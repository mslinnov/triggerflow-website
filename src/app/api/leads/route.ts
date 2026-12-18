import { NextRequest, NextResponse } from 'next/server';
import { readDownloadUrl } from '@/lib/lead-magnet-download';
import { readVisitorIp } from '@/lib/visitor-ip';
import { isTransportSafe, saveSiteLead } from '@/lib/site-lead';

/**
 * Réception des leads des landing pages d'acquisition et des formulaires du site.
 *
 * 1. Enregistre le lead dans le CRM TriggerFlow (`saveSiteLead`) : fiche
 *    prospect créée ou complétée, note avec la saisie, notification à l'équipe.
 * 2. Quand le corps porte un `magnet` (le slug d'un livre blanc), relaie la
 *    capture à l'API TriggerFlow, qui rend le lien compté du guide. Ce lien
 *    repart vers le navigateur (`downloadUrl`) pour un téléchargement immédiat.
 */

/**
 * Base de l'API TriggerFlow. La barre oblique finale est retirée ici plutôt
 * que d'être interdite : une base collée avec sa barre produirait sinon une URL
 * à double barre que le routeur Laravel ne reconnaît pas.
 */
const TRIGGERFLOW_API_URL = process.env.TRIGGERFLOW_API_URL?.trim().replace(/\/+$/, '');
// Secret partagé avec le backend, attendu dans l'en-tête X-TF-Lead-Secret.
const LEAD_MAGNET_SECRET = process.env.LEAD_MAGNET_SECRET?.trim();

/**
 * Délai maximal du relais. Le visiteur attend cette réponse. Elle porte le
 * lien du guide, mais trois secondes suffisent : au-delà, le formulaire
 * affiche un succès sans bouton et l'équipe reprend le lead, déjà dans le
 * CRM, à la main.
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
 * motif de validation, et nous créerions alors une fiche prospect sur une adresse qui n'existe pas. Trop longue, on refuse.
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
 * Ils partent dans la note de la fiche prospect et la notification de l'équipe.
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

function sanitize(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, MAX_TEXT_LENGTH);
}

/**
 * Normalise un numéro en E.164 pour la fiche prospect. Retourne null si le
 * numéro n'est pas exploitable : mieux vaut un lead sans téléphone qu'un lead
 * perdu.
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
  // le CRM, le formulaire afficherait un succès, et aucun guide ne partirait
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
 * doit pas faire perdre le lead, déjà enregistré dans le CRM et déjà signalé à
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
      // attend, et le lead est déjà dans le CRM.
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
    const firstName = sanitize(body.firstName);
    const goal = sanitize(body.goal);
    const magnet = readMagnetSlug(body.magnet);
    const visitorIp = readVisitorIp(request);

    // Une demande de rappel sans numéro ne sert à rien : refusée avant tout enregistrement, pour que le
    // visiteur corrige son numéro au lieu de croire la demande partie. Seul critère, 8 chiffres au moins :
    // `normalizePhone` ne connaît que la France et le format +…, un numéro étranger écrit sans + doit
    // quand même passer, tel que saisi.
    const phoneInput = sanitize(body.phone);
    if (goal === 'rappel' && phoneInput.replace(/\D/g, '').length < 8) {
      return NextResponse.json({ success: false, error: 'invalid_phone' }, { status: 400 });
    }
    // Normalisé quand c'est possible ; sinon, pour un rappel seulement, tel que saisi (déjà contrôlé).
    const phone = normalizePhone(body.phone) ?? (goal === 'rappel' ? phoneInput : '');

    const rooms = sanitizeNumber(body.rooms);
    const estimatedRevenue = sanitizeNumber(body.estimatedRevenue);
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, MAX_MESSAGE_LENGTH) : '';

    const saved = await saveSiteLead(
      {
        email,
        firstname: firstName,
        hotel_name: sanitize(body.hotelName),
        phone,
        pms: sanitize(body.pms),
        rooms: rooms ?? undefined,
        rooms_range: sanitize(body.roomsRange),
        estimated_revenue: estimatedRevenue ?? undefined,
        goal,
        message,
        slot: sanitize(body.slot),
        source: sanitize(body.source) || 'landing-page',
        locale,
        attribution: readAttribution(body.attribution),
      },
      visitorIp,
    );

    if (!saved.ok) {
      // Jamais l'adresse dans le journal : seulement la nature de l'échec.
      console.error('[leads] Lead NON enregistré dans TriggerFlow:', saved.reason, saved.status ?? '');

      // En développement sans backend configuré, on laisse passer pour ne pas bloquer le travail
      // sur le formulaire. En production, un succès sans enregistrement ferait perdre le lead en silence.
      if (saved.reason === 'not_configured' && process.env.NODE_ENV !== 'production') {
        return successResponse(null);
      }

      return NextResponse.json(
        { success: false, error: saved.reason === 'not_configured' ? 'not_configured' : 'api_error' },
        { status: saved.reason === 'not_configured' ? 503 : 500 }
      );
    }

    // Relais du livre blanc, en dernier : le lead est enregistré et l'équipe
    // prévenue, donc plus rien ne peut le faire perdre. Son lien de
    // téléchargement repart vers le navigateur, qui l'affiche en bouton.
    const downloadUrl = magnet ? await relayLeadMagnet(magnet, email, firstName, visitorIp) : null;
    return successResponse(downloadUrl);
  } catch (error) {
    console.error('[leads] Error:', error);
    return NextResponse.json(
      { success: false, error: 'server_error' },
      { status: 500 }
    );
  }
}
