/**
 * Enregistrement d'un lead du site dans le CRM TriggerFlow (remplace Brevo).
 *
 * Appel serveur à serveur, porté par le même secret partagé que le relais des
 * livres blancs (en-tête X-TF-Lead-Secret). Le backend crée ou complète la
 * fiche prospect, y laisse une note avec tout ce que le visiteur a saisi et
 * prévient l'équipe par e-mail (sauf pour une inscription newsletter).
 */

export interface SiteLeadPayload {
  email: string;
  firstname?: string;
  hotel_name?: string;
  phone?: string;
  pms?: string;
  rooms?: number;
  rooms_range?: string;
  estimated_revenue?: number;
  goal?: string;
  message?: string;
  slot?: string;
  source?: string;
  locale?: string;
  attribution?: Record<string, string>;
}

export type SiteLeadResult =
  | { ok: true }
  | { ok: false; reason: 'not_configured' | 'unsafe_transport' | 'unreachable' | 'rejected'; status?: number };

const SAVE_TIMEOUT_MS = 8000;

/** Le secret ne part que sur un canal chiffré ; `http://localhost` toléré pour le développement. */
export function isTransportSafe(baseUrl: string): boolean {
  return baseUrl.startsWith('https://') || baseUrl.startsWith('http://localhost');
}

/** Retire les champs vides : le backend n'a pas à recevoir de chaînes vides. */
function compact(payload: SiteLeadPayload): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) =>
      value !== undefined && value !== null && value !== '' && !(typeof value === 'object' && Object.keys(value).length === 0),
    ),
  );
}

export async function saveSiteLead(payload: SiteLeadPayload, visitorIp: string | null): Promise<SiteLeadResult> {
  // Lues à l'appel, pas au chargement du module : les tests posent leurs variables avant chaque scénario.
  const baseUrl = process.env.TRIGGERFLOW_API_URL?.trim().replace(/\/+$/, '');
  const secret = process.env.LEAD_MAGNET_SECRET?.trim();

  if (!baseUrl || !secret) return { ok: false, reason: 'not_configured' };
  if (!isTransportSafe(baseUrl)) return { ok: false, reason: 'unsafe_transport' };

  const headers: Record<string, string> = {
    accept: 'application/json',
    'content-type': 'application/json',
    'X-TF-Lead-Secret': secret,
  };
  if (visitorIp) headers['X-TF-Visitor-Ip'] = visitorIp;

  try {
    const response = await fetch(`${baseUrl}/api/public-site-lead`, {
      method: 'POST',
      headers,
      body: JSON.stringify(compact(payload)),
      // Un en-tête maison suit une redirection tel quel, fût-elle vers un autre domaine : on refuse de suivre.
      redirect: 'error',
      signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
    });
    return response.ok ? { ok: true } : { ok: false, reason: 'rejected', status: response.status };
  } catch {
    return { ok: false, reason: 'unreachable' };
  }
}
