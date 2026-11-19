/**
 * Provenance d'une démo réservée : le canal par lequel le visiteur est arrivé sur le site
 * (recherche, IA, campagne, site référent, direct), relevé à la première page de la visite et
 * envoyé au CRM quand la réservation aboutit (/merci-rdv). C'est le compteur principal du
 * référencement (CRM > Contenu > Vue référencement).
 *
 * Sans donnée personnelle : ni identifiant, ni IP gardée, ni suivi d'une visite à l'autre.
 * Le canal vit dans le sessionStorage (effacé à la fermeture de l'onglet), qu'un calendrier
 * intégré à /demo partage avec la page qui l'accueille (même origine, même onglet).
 */

export const DEMO_CHANNELS = ['recherche', 'ia', 'campagne', 'site_referent', 'direct', 'inconnu'] as const;
export type DemoChannel = (typeof DEMO_CHANNELS)[number];

export interface DemoSource {
  channel: DemoChannel;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referrer_host: string | null;
  landing_path: string | null;
}

const STORAGE_KEY = 'tf_demo_source';

const IA = /(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|mistral\.ai|chat\.mistral\.ai|you\.com|phind\.com)$|^chatgpt|^perplexity|^claude|^gemini|^copilot/i;
const RECHERCHE = /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|ecosia\.org|qwant\.com|yahoo\.[a-z.]+|search\.brave\.com|yandex\.[a-z.]+|baidu\.com)$|^(google|bing|duckduckgo|ecosia|qwant|yahoo|brave)$/i;
const PAYANT = /^(cpc|ppc|paid|paid[_-]?social|display|retargeting)$/i;

const court = (v: string | null | undefined, max: number) => {
  const t = (v ?? '').trim();
  return t ? t.slice(0, max) : null;
};

function hote(referrer: string): string | null {
  try {
    return new URL(referrer).hostname.replace(/^www\./, '').toLowerCase() || null;
  } catch {
    return null;
  }
}

/** Canal d'une arrivée sur le site, d'après ses UTM et la page d'où vient le visiteur. */
export function classifyVisit(search: string, referrer: string, ownHost: string, landingPath: string): DemoSource {
  const params = new URLSearchParams(search);
  const utm_source = court(params.get('utm_source'), 100);
  const utm_medium = court(params.get('utm_medium'), 100);
  const utm_campaign = court(params.get('utm_campaign'), 100);
  const own = ownHost.replace(/^www\./, '').toLowerCase();
  const referrer_host = hote(referrer);
  const externe = referrer_host && referrer_host !== own && !referrer_host.endsWith(`.${own}`) ? referrer_host : null;

  let channel: DemoChannel;
  if (utm_medium && PAYANT.test(utm_medium)) channel = 'campagne';
  else if (utm_source && IA.test(utm_source)) channel = 'ia';
  else if (externe && IA.test(externe)) channel = 'ia';
  else if (utm_source && RECHERCHE.test(utm_source)) channel = 'recherche';
  else if (utm_source) channel = 'campagne';
  else if (externe && RECHERCHE.test(externe)) channel = 'recherche';
  else if (externe) channel = 'site_referent';
  else if (referrer_host) channel = 'inconnu'; // navigation interne sans première page relevée
  else channel = 'direct';

  return { channel, utm_source, utm_medium, utm_campaign, referrer_host: externe, landing_path: court(landingPath, 300) };
}

/** Relève la première page de la visite ; les pages suivantes ne changent rien. */
export function recordLanding(win: Pick<Window, 'location' | 'sessionStorage'> & { document: Pick<Document, 'referrer'> }): void {
  try {
    if (win.sessionStorage.getItem(STORAGE_KEY)) return;
    const source = classifyVisit(win.location.search, win.document.referrer, win.location.hostname, win.location.pathname);
    win.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(source));
  } catch {
    // Stockage indisponible (navigation privée stricte) : la démo comptera en « inconnu ».
  }
}

export function readLanding(storage: Pick<Storage, 'getItem'>): DemoSource | null {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? parseDemoBooking(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export interface DemoBookingPayload extends DemoSource {
  lemcal_source: string | null;
}

/** Corps reçu par la route /api/demo-reservee, contrôlé champ par champ (le navigateur n'est pas sûr). */
export function parseDemoBooking(raw: unknown): DemoBookingPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const s = (k: string, max: number) => (typeof r[k] === 'string' ? court(r[k] as string, max) : null);
  const channel = DEMO_CHANNELS.includes(r.channel as DemoChannel) ? (r.channel as DemoChannel) : 'inconnu';
  const landing = s('landing_path', 300);
  const host = s('referrer_host', 200);
  return {
    channel,
    utm_source: s('utm_source', 100),
    utm_medium: s('utm_medium', 100),
    utm_campaign: s('utm_campaign', 100),
    referrer_host: host && /^[a-z0-9.-]+$/i.test(host) ? host : null,
    landing_path: landing && landing.startsWith('/') ? landing : null,
    lemcal_source: s('lemcal_source', 60),
  };
}
