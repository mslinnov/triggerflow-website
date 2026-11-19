import { NextRequest, NextResponse } from 'next/server';
import { isBotUserAgent, readBoundedText } from '@/lib/calendrier-evenements';
import { SlidingWindowLimiter } from '@/lib/calendrier-rappel';
import { readVisitorIp, visitorKey } from '@/lib/visitor-ip';
import { parseDemoBooking } from '@/lib/demo-source';

/**
 * Démo réservée : relaie au CRM le canal d'arrivée du visiteur (src/lib/demo-source.ts), envoyé
 * par /merci-rdv une fois par onglet. Le secret partagé (LEAD_MAGNET_SECRET, comme la captation)
 * ne part jamais dans le navigateur. Répond toujours 202 : le visiteur n'attend rien, et une
 * démo perdue ne doit rien changer pour lui. Robots, relais non configuré ou limite atteinte :
 * rien n'est relayé.
 */

const RELAY_TIMEOUT_MS = 3000;
const MAX_BODY_BYTES = 2 * 1024;
// Une réservation par visiteur et par quart d'heure suffit largement ; le reste est du bruit.
const limiter = new SlidingWindowLimiter(3, 15 * 60 * 1000);

const accepted = () => new NextResponse(null, { status: 202 });

export async function POST(request: NextRequest) {
  if (isBotUserAgent(request.headers.get('user-agent'))) return accepted();

  const apiUrl = process.env.TRIGGERFLOW_API_URL?.trim().replace(/\/+$/, '');
  const secret = process.env.LEAD_MAGNET_SECRET?.trim();
  if (!apiUrl || !secret) {
    console.error('[demo-reservee] Relais non configuré (TRIGGERFLOW_API_URL ou LEAD_MAGNET_SECRET)');
    return accepted();
  }

  const visitorIp = readVisitorIp(request);
  if (!limiter.allow(visitorKey(visitorIp))) return accepted();

  // sendBeacon envoie le JSON en text/plain : lu tel quel, quel que soit le Content-Type.
  const text = await readBoundedText(request, MAX_BODY_BYTES).catch(() => '');
  if (!text) return accepted();
  let payload = null;
  try {
    payload = parseDemoBooking(JSON.parse(text));
  } catch {
    // Corps illisible : rien à relayer.
  }
  if (!payload) return accepted();

  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json', 'X-TF-Lead-Secret': secret };
  if (visitorIp) headers['X-TF-Visitor-Ip'] = visitorIp;
  try {
    const response = await fetch(`${apiUrl}/api/public-seo/demo-bookings`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(RELAY_TIMEOUT_MS),
    });
    if (!response.ok && response.status !== 429) console.error(`[demo-reservee] Réponse du CRM : ${response.status}`);
  } catch (error) {
    console.error(`[demo-reservee] Relais en échec : ${error instanceof Error ? error.name : 'inconnu'}`);
  }
  return accepted();
}
