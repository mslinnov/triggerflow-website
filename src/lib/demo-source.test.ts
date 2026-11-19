import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyVisit, parseDemoBooking, readLanding, recordLanding } from './demo-source';

const SITE = 'www.trigger-flow.com';
const canal = (search: string, referrer: string) => classifyVisit(search, referrer, SITE, '/fr').channel;

test('les IA, par leur lien (utm_source posé par ChatGPT) ou par la page d’origine', () => {
  assert.equal(canal('?utm_source=chatgpt.com', ''), 'ia');
  assert.equal(canal('', 'https://www.perplexity.ai/search?q=crm'), 'ia');
  assert.equal(canal('', 'https://claude.ai/'), 'ia');
  assert.equal(canal('', 'https://gemini.google.com/app'), 'ia');
});

test('la recherche, les campagnes, les sites référents, le direct', () => {
  assert.equal(canal('', 'https://www.google.fr/'), 'recherche');
  assert.equal(canal('', 'https://www.bing.com/'), 'recherche');
  assert.equal(canal('?utm_source=google&utm_medium=cpc', 'https://www.google.fr/'), 'campagne');
  assert.equal(canal('?utm_source=newsletter-thais&utm_medium=email', ''), 'campagne');
  assert.equal(canal('', 'https://hoteltechreport.com/fr/marketing/hotel-crm'), 'site_referent');
  assert.equal(canal('', ''), 'direct');
  assert.equal(canal('', 'https://www.trigger-flow.com/fr/produit'), 'inconnu');
});

test('première page de la visite seulement, sans rien garder d’identifiant', () => {
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  const win = (search: string, referrer: string, pathname: string) => ({
    location: { search, hostname: SITE, pathname } as Location,
    sessionStorage: storage as unknown as Storage,
    document: { referrer },
  });

  recordLanding(win('', 'https://chatgpt.com/', '/fr/integrations/pms/thais'));
  recordLanding(win('', 'https://www.trigger-flow.com/fr/integrations/pms/thais', '/fr/demo'));
  const lu = readLanding(storage);
  assert.equal(lu?.channel, 'ia');
  assert.equal(lu?.landing_path, '/fr/integrations/pms/thais');
  assert.equal(lu?.referrer_host, 'chatgpt.com');
});

test('corps contrôlé : canal inconnu ramené à « inconnu », adresse et hôte douteux écartés', () => {
  const p = parseDemoBooking({ channel: 'pub', landing_path: 'https://ailleurs.com', referrer_host: 'evil.com/<x>', lemcal_source: 'site', email: 'x@y.fr' });
  assert.deepEqual(p, { channel: 'inconnu', utm_source: null, utm_medium: null, utm_campaign: null, referrer_host: null, landing_path: null, lemcal_source: 'site' });
  assert.equal(parseDemoBooking('texte'), null);
});
