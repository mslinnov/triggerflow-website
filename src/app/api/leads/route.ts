import { NextRequest, NextResponse } from 'next/server';
import { readDownloadUrl } from '@/lib/lead-magnet-download';
import { readVisitorIp } from '@/lib/visitor-ip';

/**
 * Réception des leads des landing pages d'acquisition (Facebook Ads).
 *
 * 1. Crée / met à jour le contact dans une liste Brevo dédiée, avec les
 *    attributs de qualification (hôtel, chambres, PMS, potentiel estimé).
 * 2. Notifie l'équipe par email transactionnel pour un rappel à chaud.
 * 3. Quand le corps porte un `magnet` (le slug d'un livre blanc), relaie la
 *    capture à l'API TriggerFlow, qui enregistre le lead et rend le lien compté
 *    du guide. Ce lien repart vers le navigateur (`downloadUrl`) pour un
 *    téléchargement immédiat. Le relais reste un effet en plus, jamais une
 *    condition de succès.
 *
 * Calqué sur src/app/api/newsletter/route.ts (même validation, même honeypot,
 * même traitement du contact déjà existant).
 */

// `.trim()` volontaire : une clé copiée avec un retour à la ligne rend
// l'en-tête `api-key` invalide et Brevo répond 401, sans que rien ne
// distingue ce cas d'une clé réellement révoquée.
const BREVO_API_KEY = process.env.BREVO_API_KEY?.trim();
const BREVO_LEADS_LIST_ID = Number(process.env.BREVO_LEADS_LIST_ID) || 0;
const LEADS_NOTIFICATION_EMAIL = process.env.LEADS_NOTIFICATION_EMAIL;
const NOTIFICATION_SENDER = { name: 'TriggerFlow Site', email: 'noreply@trigger-flow.com' };

/**
 * Base de l'API TriggerFlow. La barre oblique finale est retirée ici plutôt
 * que d'être interdite : la variable est saisie à la main dans le tableau de
 * bord Cloudflare, et une base collée avec sa barre produirait sinon une URL
 * à double barre que le routeur Laravel ne reconnaît pas.
 */
const TRIGGERFLOW_API_URL = process.env.TRIGGERFLOW_API_URL?.trim().replace(/\/+$/, '');
// Secret partagé avec le backend, attendu dans l'en-tête X-TF-Lead-Secret.
// `.trim()` pour la même raison que la clé Brevo.
const LEAD_MAGNET_SECRET = process.env.LEAD_MAGNET_SECRET?.trim();

/**
 * Le secret ne part que sur un canal chiffré. Une base saisie en `http://` par
 * inadvertance dans le tableau de bord Cloudflare le mettrait en clair sur le
 * réseau, et rien dans la réponse ne le signalerait. Seul `http://localhost`
 * est toléré, pour travailler contre un backend local.
 */
function isTransportSafe(baseUrl: string): boolean {
  return baseUrl.startsWith('https://') || baseUrl.startsWith('http://localhost');
}

/**
 * Délai maximal du relais. Le visiteur attend cette réponse, derrière deux
 * appels Brevo eux-mêmes non bornés. Elle porte le lien du guide, mais trois
 * secondes suffisent : au-delà, le formulaire affiche un succès sans bouton et
 * l'équipe reprend le lead, déjà dans Brevo, à la main.
 */
const RELAY_TIMEOUT_MS = 3000;

/**
 * Slugs de livres blancs connus du backend. La liste est fermée parce que le
 * `magnet` vient du navigateur et finit dans un chemin d'URL : une valeur
 * libre ouvrirait la porte à un chemin fabriqué, et ferait de toute façon
 * répondre 404 au backend.
 */
const LEAD_MAGNET_SLUGS = ['post-sejour', 'ventes-additionnelles', 'clients-ota', 'campagnes'] as const;
type LeadMagnetSlug = (typeof LEAD_MAGNET_SLUGS)[number];

const MAX_TEXT_LENGTH = 120;

/**
 * Longueur maximale d'une adresse acceptée. La limite de la norme, et celle
 * que le backend applique de son côté.
 *
 * L'adresse ne passe volontairement PAS par `sanitize` : tronquer à 120
 * caractères fabriquerait une adresse plus courte qui franchit encore le
 * motif de validation, et nous créerions alors un contact Brevo puis une
 * fiche prospect sur une adresse qui n'existe pas. Trop longue, on refuse.
 */
const MAX_EMAIL_LENGTH = 255;

interface LeadBody {
  email: string;
  firstName?: string;
  hotelName?: string;
  rooms?: number;
  phone?: string;
  pms?: string;
  /** Potentiel mensuel estimé par le simulateur, en euros. */
  estimatedRevenue?: number;
  /** Identifiant de la landing page source (ex. « fb-upsell »). */
  source?: string;
  /**
   * Offre de conversion : « demo », « whitepaper », « contact » ou « rappel » (demande d'appel, téléphone
   * obligatoire).
   */
  goal?: string;
  /** Créneau d'appel souhaité (« Le matin »), pour l'offre « rappel ». Part dans la notification seulement. */
  slot?: string;
  /** Slug du livre blanc demandé, quand la page en propose un. */
  magnet?: string;
  locale?: string;
  /** Message libre (formulaire de contact). Part dans la notification seulement. */
  message?: string;
  /** Tranche de chambres déclarée (« 21-50 »), quand le formulaire n'a pas de nombre. */
  roomsRange?: string;
  /** Source de la visite (gclid, UTM, page d'arrivée), lue par le navigateur. */
  attribution?: Record<string, unknown>;
  honeypot?: string;
}

const MAX_MESSAGE_LENGTH = 2000;

/**
 * Champs d'attribution acceptés, et eux seuls : la valeur vient du navigateur.
 * Ils vont dans la notification de l'équipe et dans les journaux, jamais dans
 * des attributs Brevo, qui refuserait le contact entier pour un attribut non
 * déclaré dans le compte.
 */
const ATTRIBUTION_FIELDS = [
  'gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'landingPath',
] as const;

function readAttribution(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {};
  const out: Record<string, string> = {};
  for (const key of ATTRIBUTION_FIELDS) {
    const v = sanitize((value as Record<string, unknown>)[key]);
    if (v) out[key.toUpperCase()] = v;
  }
  return out;
}

/** Échappe le texte libre avant de l'insérer dans le HTML de la notification. */
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

function sanitize(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, MAX_TEXT_LENGTH);
}

/**
 * Normalise un numéro français en E.164 pour l'attribut SMS de Brevo, qui
 * refuse tout autre format et ferait alors échouer la création du contact
 * entier. Retourne null si le numéro n'est pas exploitable : mieux vaut un
 * lead sans téléphone qu'un lead perdu.
 */
function normalizePhone(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const digits = value.replace(/[^\d+]/g, '');
  if (!digits) return null;
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits;
  if (/^00[1-9]\d{7,14}$/.test(digits)) return `+${digits.slice(2)}`;
  if (/^0[1-9]\d{8}$/.test(digits)) return `+33${digits.slice(1)}`;
  if (/^33[1-9]\d{8}$/.test(digits)) return `+${digits}`;
  return null;
}

function sanitizeNumber(value: unknown): number | null {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed);
}

function readMagnetSlug(value: unknown): LeadMagnetSlug | null {
  // `sanitize` borne la longueur : la valeur vient du navigateur et finit dans
  // un journal, une chaîne d'un mégaoctet n'a pas à y entrer.
  const slug = sanitize(value);
  if ((LEAD_MAGNET_SLUGS as readonly string[]).includes(slug)) {
    return slug as LeadMagnetSlug;
  }

  // Un slug demandé mais inconnu est le scénario du troisième guide ajouté au
  // site sans étendre cette liste : les leads continueraient d'arriver dans
  // Brevo, le formulaire afficherait un succès, et aucun guide ne partirait
  // jamais. On l'apprendrait par un prospect mécontent. D'où cette trace.
  if (slug) {
    console.error('[leads] Slug de livre blanc inconnu, relais ignoré, slug:', slug);
  }
  return null;
}

/**
 * Relaie la capture au backend TriggerFlow, qui enregistre le lead et rend le
 * lien compté du guide.
 *
 * Best-effort strict : cette fonction ne lève jamais. Un échec du relais ne
 * doit pas faire perdre le lead, déjà enregistré dans Brevo et déjà signalé à
 * l'équipe à ce stade. On journalise le slug et le code de retour, jamais
 * l'adresse : ces journaux sont consultables largement, une adresse qui y
 * entre n'en ressort plus.
 *
 * Retourne le `download_url` que le backend renvoie sur 201, pour le
 * téléchargement immédiat : les séquences d'e-mails des guides sont éteintes
 * (décision de Mounir du 02/11/2026), ce lien est donc le seul moyen pour le
 * visiteur d'avoir son guide. Il n'est rendu que s'il s'agit d'une URL https
 * sur le domaine des liens comptés du backend (`readDownloadUrl`) ; dans tous
 * les autres cas, et à chaque échec, la fonction rend null et le formulaire
 * affiche un succès sans bouton.
 */
async function relayLeadMagnet(
  slug: LeadMagnetSlug,
  email: string,
  firstName: string,
  visitorIp: string | null
): Promise<string | null> {
  if (!TRIGGERFLOW_API_URL || !LEAD_MAGNET_SECRET) {
    const missing = [
      !TRIGGERFLOW_API_URL && 'TRIGGERFLOW_API_URL',
      !LEAD_MAGNET_SECRET && 'LEAD_MAGNET_SECRET',
    ].filter(Boolean);
    console.error('[leads] Relais lead magnet non configuré:', missing.join(', '), 'slug:', slug);
    return null;
  }

  if (!isTransportSafe(TRIGGERFLOW_API_URL)) {
    console.error('[leads] Relais refusé, base non chiffrée, le secret ne part pas. Slug:', slug);
    return null;
  }

  const headers: Record<string, string> = {
    'accept': 'application/json',
    'content-type': 'application/json',
    'X-TF-Lead-Secret': LEAD_MAGNET_SECRET,
  };
  if (visitorIp) {
    headers['X-TF-Visitor-Ip'] = visitorIp;
  } else {
    // Omettre l'en-tête est le bon choix, mais ce n'est pas anodin : le backend
    // retombe alors sur l'IP de notre serveur et son quota par IP devient un
    // quota unique pour tous nos visiteurs. Si cette ligne se met à sortir en
    // rafale, c'est que `x-forwarded-for` (complété par Apache) ne nous parvient plus.
    console.error('[leads] IP visiteur illisible, en-tête omis, slug:', slug);
  }

  try {
    const response = await fetch(`${TRIGGERFLOW_API_URL}/api/public-lead-magnet/${slug}`, {
      method: 'POST',
      headers,
      // `tf_hp` est le honeypot du backend : toujours vide, le nôtre a déjà
      // filtré les bots en amont.
      body: JSON.stringify({ email, firstname: firstName, tf_hp: '' }),
      // Une redirection ne rejoue pas seulement la requête : la spécification
      // ne retire que les en-têtes d'authentification standard, un en-tête
      // maison comme le nôtre est renvoyé tel quel vers l'hôte de destination,
      // fût-il sur un autre domaine. Il suffirait d'avoir saisi le domaine
      // apex au lieu du sous-domaine applicatif pour que le secret parte
      // ailleurs sans le moindre signal. On refuse donc de suivre.
      redirect: 'error',
      signal: AbortSignal.timeout(RELAY_TIMEOUT_MS),
    });

    if (!response.ok) {
      // 409 = capture concurrente, le lien est rendu à l'autre requête ;
      // 422 = adresse refusée ; 404 = slug inconnu ; 503 = secret absent côté
      // backend. Aucun de ces cas ne justifie de réessayer ici : le visiteur
      // attend, et le lead est déjà dans Brevo.
      console.error('[leads] Relais TriggerFlow en échec, slug:', slug, 'statut:', response.status);
      return null;
    }

    const downloadUrl = await readDownloadUrl(response);
    if (!downloadUrl) {
      // Captation acceptée mais aucun lien exploitable : guide sans document
      // câblé côté backend, ou lien hors du domaine attendu. Le visiteur repart
      // sans bouton, l'équipe doit le savoir.
      console.error('[leads] Relais réussi sans lien de téléchargement exploitable, slug:', slug);
    }
    return downloadUrl;
  } catch (error) {
    // Délai dépassé ou réseau injoignable. On journalise le nom de l'erreur
    // seulement : le corps de la requête, donc l'adresse, n'a pas à s'y
    // retrouver par un message d'exception trop bavard.
    const reason = error instanceof Error ? error.name : 'unknown';
    console.error('[leads] Relais TriggerFlow injoignable, slug:', slug, 'cause:', reason);
    return null;
  }
}

/** Réponse de succès, avec le lien du guide quand le relais l'a obtenu. */
function successResponse(downloadUrl: string | null): NextResponse {
  return NextResponse.json({ success: true, ...(downloadUrl ? { downloadUrl } : {}) });
}

/**
 * Objet de la notification selon l'offre demandée : le livre blanc est envoyé à la main au démarrage, il
 * faut pouvoir trier la boîte sans ouvrir. Toute autre offre est une demande de démo. Une Map, pas un
 * objet : `OFFRE` vient du navigateur et ne doit pas pouvoir lire le prototype (`constructor`…).
 */
const SUBJECT_BY_OFFER = new Map([
  ['whitepaper', 'Livre blanc à envoyer'],
  ['contact', 'Message du site'],
  ['rappel', 'Demande de rappel'],
]);

/**
 * Notifie l'équipe. Best-effort : un échec d'envoi ne doit jamais faire perdre
 * le lead, qui est déjà enregistré dans Brevo à ce stade.
 */
async function notifyTeam(lead: Record<string, string>): Promise<void> {
  if (!BREVO_API_KEY || !LEADS_NOTIFICATION_EMAIL) return;

  const rows = Object.entries(lead)
    .map(([key, value]) => `<tr><td style="padding:4px 12px 4px 0;vertical-align:top"><strong>${escapeHtml(key)}</strong></td><td style="white-space:pre-line">${escapeHtml(value)}</td></tr>`)
    .join('');

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: NOTIFICATION_SENDER,
        to: [{ email: LEADS_NOTIFICATION_EMAIL }],
        subject: `${SUBJECT_BY_OFFER.get(lead.OFFRE) ?? 'Demande de démo'} : ${lead.ETABLISSEMENT || lead.email}`,
        htmlContent: `<h2>Nouveau lead landing page</h2><table>${rows}</table>`,
      }),
    });

    if (!response.ok) {
      console.error('[leads] Brevo notification error:', response.status);
    }
  } catch (error) {
    console.error('[leads] Notification failed:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: LeadBody = await request.json();

    // Honeypot — si rempli, on rejette silencieusement (le bot croit avoir réussi)
    if (body.honeypot) {
      return NextResponse.json({ success: true });
    }

    const email = (typeof body.email === 'string' ? body.email.trim() : '').toLowerCase();
    if (!email || email.length > MAX_EMAIL_LENGTH || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'invalid_email' },
        { status: 400 }
      );
    }

    const locale = body.locale === 'en' ? 'en' : 'fr';
    const attributes: Record<string, string | number> = {
      LOCALE: locale,
      SOURCE: sanitize(body.source) || 'landing-page',
    };

    const firstName = sanitize(body.firstName);
    const hotelName = sanitize(body.hotelName);
    const phone = normalizePhone(body.phone);
    const pms = sanitize(body.pms);
    const rooms = sanitizeNumber(body.rooms);
    const estimatedRevenue = sanitizeNumber(body.estimatedRevenue);
    const goal = sanitize(body.goal);
    const magnet = readMagnetSlug(body.magnet);

    // Une demande de rappel sans numéro ne sert à rien : refusée avant tout appel à Brevo, pour que le
    // visiteur corrige son numéro au lieu de croire la demande partie. Seul critère, 8 chiffres au moins :
    // `normalizePhone` ne connaît que la France et le format +…, un numéro étranger écrit sans + doit
    // quand même passer. L'équipe le lit tel que saisi dans la notification (TELEPHONE_SAISI) ; l'attribut
    // SMS de Brevo reste réservé aux numéros normalisés.
    const phoneInput = goal === 'rappel' ? sanitize(body.phone) : '';
    if (goal === 'rappel' && phoneInput.replace(/\D/g, '').length < 8) {
      return NextResponse.json({ success: false, error: 'invalid_phone' }, { status: 400 });
    }

    if (firstName) attributes.PRENOM = firstName;
    // ETABLISSEMENT existe déjà côté Brevo, on réutilise plutôt que de créer
    // un doublon HOTEL.
    if (hotelName) attributes.ETABLISSEMENT = hotelName;
    if (phone) attributes.SMS = phone;
    if (pms) attributes.PMS = pms;
    if (rooms !== null) attributes.CHAMBRES = rooms;
    if (estimatedRevenue !== null) attributes.POTENTIEL_ESTIME = estimatedRevenue;
    if (goal) attributes.OFFRE = goal;

    // Configuration absente. En développement on laisse passer pour ne pas
    // bloquer le travail sur le formulaire ; en production on échoue bruyamment.
    //
    // Renvoyer un succès quand rien n'est enregistré est le pire comportement
    // possible pendant une campagne payante : le visiteur croit son message
    // parti, l'équipe ne voit rien arriver, et personne ne s'en aperçoit avant
    // d'avoir dépensé le budget. C'est exactement ce qui est arrivé ici.
    if (!BREVO_API_KEY || !BREVO_LEADS_LIST_ID) {
      const missing = [
        !BREVO_API_KEY && 'BREVO_API_KEY',
        !BREVO_LEADS_LIST_ID && 'BREVO_LEADS_LIST_ID',
      ].filter(Boolean);

      console.error('[leads] Configuration manquante:', missing.join(', '), '— lead NON enregistré:', {
        email,
        ...attributes,
      });

      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { success: false, error: 'not_configured' },
          { status: 503 }
        );
      }

      // En développement le relais est quand même tenté : c'est la seule façon
      // de travailler la chaîne du livre blanc contre un backend local sans
      // avoir à se procurer les identifiants Brevo.
      const downloadUrl = magnet ? await relayLeadMagnet(magnet, email, firstName, readVisitorIp(request)) : null;
      return successResponse(downloadUrl);
    }

    const response = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': BREVO_API_KEY,
      },
      body: JSON.stringify({
        email,
        listIds: [BREVO_LEADS_LIST_ID],
        attributes,
        updateEnabled: true,
      }),
    });

    const errorData = response.ok || response.status === 204
      ? null
      : await response.json().catch(() => null);

    // Contact déjà existant — mis à jour par updateEnabled, on traite en succès
    if (errorData && errorData.code !== 'duplicate_parameter') {
      console.error('[leads] Brevo API error:', response.status, errorData);

      // Brevo est en panne, pas nous : le relais est tenté quand même, sans
      // quoi le visiteur repartirait sans guide alors que notre propre backend
      // était disponible. Le lien de téléchargement n'est pas remonté ici, la
      // réponse étant un échec du point de vue du formulaire : le visiteur
      // réessaie, et le backend rend le lien à la seconde captation.
      if (magnet) {
        await relayLeadMagnet(magnet, email, firstName, readVisitorIp(request));
      }

      // Le code d'erreur Brevo est renvoye au client : il ne contient aucune
      // donnee personnelle, seulement la nature du refus (`unauthorized`,
      // `invalid_parameter`...), et sans lui un diagnostic impose un acces aux
      // logs du serveur que l'equipe n'a pas toujours sous la main.
      return NextResponse.json(
        {
          success: false,
          error: 'api_error',
          brevoStatus: response.status,
          brevoCode: typeof errorData.code === 'string' ? errorData.code : null,
        },
        { status: 500 }
      );
    }

    const message = typeof body.message === 'string' ? body.message.trim().slice(0, MAX_MESSAGE_LENGTH) : '';
    const roomsRange = sanitize(body.roomsRange);
    const slot = sanitize(body.slot);
    await notifyTeam({
      email,
      ...Object.fromEntries(Object.entries(attributes).map(([key, value]) => [key, String(value)])),
      ...(roomsRange ? { CHAMBRES_TRANCHE: roomsRange } : {}),
      ...(slot ? { CRENEAU: slot } : {}),
      ...(phoneInput ? { TELEPHONE_SAISI: phoneInput } : {}),
      ...(message ? { MESSAGE: message } : {}),
      ...readAttribution(body.attribution),
    });

    // Relais du livre blanc, en dernier : le lead est enregistré et l'équipe
    // prévenue, donc plus rien ne peut le faire perdre. Son lien de
    // téléchargement repart vers le navigateur, qui l'affiche en bouton.
    const downloadUrl = magnet ? await relayLeadMagnet(magnet, email, firstName, readVisitorIp(request)) : null;
    return successResponse(downloadUrl);
  } catch (error) {
    console.error('[leads] Error:', error);
    return NextResponse.json(
      { success: false, error: 'server_error' },
      { status: 500 }
    );
  }
}
