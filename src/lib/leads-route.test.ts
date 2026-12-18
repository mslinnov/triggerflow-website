import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';

/**
 * Route /api/leads, backend TriggerFlow remplacé par un faux `fetch` : aucun appel réel, ni fiche créée ni e-mail envoyé.
 * La route lit sa configuration au chargement du module, d'où les variables posées avant l'import.
 */
process.env.TRIGGERFLOW_API_URL = 'https://api.example.test';
process.env.LEAD_MAGNET_SECRET = 'secret-de-test';

interface ApiCall {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}

const calls: ApiCall[] = [];
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  calls.push({
    url: String(input),
    headers: (init?.headers ?? {}) as Record<string, string>,
    body: JSON.parse(String(init?.body ?? '{}')),
  });
  return new Response('{"message":"ok"}', { status: 201, headers: { 'content-type': 'application/json' } });
}) as typeof fetch;

async function post(body: Record<string, unknown>) {
  const { POST } = await import('../app/api/leads/route');
  calls.length = 0;
  const response = await POST(
    new NextRequest('http://localhost/api/leads', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
  return { status: response.status, payload: (await response.json()) as Record<string, unknown> };
}

const leadCall = () => calls.find((call) => call.url === 'https://api.example.test/api/public-site-lead');

const rappel = {
  email: 'Directrice@Hotel-Test.fr',
  firstName: 'Claire',
  hotelName: 'Hôtel des Tests',
  source: 'lp-crm-hotelier',
  goal: 'rappel',
  slot: 'Le matin',
  locale: 'fr',
};

test('rappel : numéro valide, lead enregistré dans TriggerFlow avec le secret, le créneau et le numéro normalisé', async () => {
  const { status, payload } = await post({ ...rappel, phone: '06 12 34 56 78' });
  assert.equal(status, 200);
  assert.equal(payload.success, true);

  const lead = leadCall();
  assert.ok(lead, 'lead envoyé à TriggerFlow');
  assert.equal(lead.headers['X-TF-Lead-Secret'], 'secret-de-test');
  assert.equal(lead.body.email, 'directrice@hotel-test.fr');
  assert.equal(lead.body.goal, 'rappel');
  assert.equal(lead.body.hotel_name, 'Hôtel des Tests');
  assert.equal(lead.body.phone, '+33612345678');
  assert.equal(lead.body.slot, 'Le matin');
  assert.equal(calls.some((call) => call.url.includes('brevo')), false);
});

test('rappel : numéro étranger écrit sans +, accepté et transmis tel que saisi', async () => {
  const { status, payload } = await post({ ...rappel, phone: '32 475 12 34 56' });
  assert.equal(status, 200);
  assert.equal(payload.success, true);
  assert.equal(leadCall()?.body.phone, '32 475 12 34 56');
});

test('rappel : numéro trop court (moins de 8 chiffres) refusé avant tout appel', async () => {
  const { status, payload } = await post({ ...rappel, phone: '+33 12 34 5' });
  assert.equal(status, 400);
  assert.equal(payload.error, 'invalid_phone');
  assert.equal(calls.length, 0);
});

test('rappel : numéro invalide refusé avant tout appel', async () => {
  const { status, payload } = await post({ ...rappel, phone: '12 34' });
  assert.equal(status, 400);
  assert.equal(payload.error, 'invalid_phone');
  assert.equal(calls.length, 0);
});

test('rappel : numéro absent refusé avant tout appel', async () => {
  const { status, payload } = await post(rappel);
  assert.equal(status, 400);
  assert.equal(payload.error, 'invalid_phone');
  assert.equal(calls.length, 0);
});

test('autres offres : téléphone facultatif, un numéro illisible n’est pas transmis', async () => {
  const lead = { email: 'contact@hotel-test.fr', hotelName: 'Hôtel des Tests', source: 'lp-test' };
  for (const goal of ['demo', 'contact', 'whitepaper']) {
    const { status } = await post({ ...lead, goal, phone: '12 34' });
    assert.equal(status, 200, goal);
    assert.equal(leadCall()?.body.goal, goal);
    assert.equal(leadCall()?.body.phone, undefined);
  }
});

test('échec de TriggerFlow : le visiteur voit une erreur, pas un faux succès', async () => {
  const original = globalThis.fetch;
  const originalError = console.error;
  console.error = () => {};
  globalThis.fetch = (async () => new Response('{}', { status: 500 })) as typeof fetch;
  try {
    const { status, payload } = await post({ email: 'contact@hotel-test.fr', goal: 'demo' });
    assert.equal(status, 500);
    assert.equal(payload.success, false);
  } finally {
    globalThis.fetch = original;
    console.error = originalError;
  }
});

test('livre blanc des campagnes : slug « campagnes » reconnu, pas de trace de slug inconnu', async () => {
  const errors: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    errors.push(args.map(String).join(' '));
  };
  try {
    const { status } = await post({
      email: 'contact@hotel-test.fr',
      source: 'fb-campagnes',
      goal: 'whitepaper',
      locale: 'fr',
      magnet: 'campagnes',
    });
    assert.equal(status, 200);
  } finally {
    console.error = original;
  }
  // Sans le slug dans LEAD_MAGNET_SLUGS, la route trace « Slug de livre blanc inconnu » et n'envoie aucun guide.
  assert.deepEqual(errors.filter((line) => line.includes('Slug de livre blanc inconnu')), []);
});
