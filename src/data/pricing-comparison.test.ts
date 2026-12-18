import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from '../../messages/fr.json';
import en from '../../messages/en.json';
import { COMPARISON_GROUPS, getComparisonGroups, getFeature } from './pricing-comparison';
import { PLANS } from './pricing';

const features = COMPARISON_GROUPS.flatMap((g) => g.features);

test('chaque ligne a, en FR et en EN, un libellé, une phrase et un exemple, sans tiret cadratin', () => {
  for (const [locale, messages] of [['fr', fr], ['en', en]] as const) {
    const c = messages.pricing.comparison as {
      features: Record<string, string>;
      tooltips: Record<string, { what?: string; example?: string }>;
    };
    for (const { key } of features) {
      const texts = [c.features[key], c.tooltips[key]?.what, c.tooltips[key]?.example];
      for (const text of texts) {
        assert.ok(text && text.trim().length > 0, `${locale} ${key} : texte manquant`);
        assert.ok(!text.includes('—'), `${locale} ${key} : tiret cadratin`);
      }
    }
  }
});

test('première ligne : e-mails compris par mois, lus dans PLANS', () => {
  assert.equal(features[0].key, 'emails');
  assert.deepEqual(features[0].values, PLANS.map((p) => p.emailsPerMonth));
});

test('lignes ajoutées et décisions du 24/11', () => {
  const marketing = COMPARISON_GROUPS.find((g) => g.key === 'marketing')!.features.map((f) => f.key);
  assert.ok(marketing.includes('sendingDomain'), 'domaine d’envoi dans Marketing & ventes');
  // Tranché par Mounir le 24/11 : 69 € domaine de l'hôtel, dès 149 € domaine dédié chauffé par TriggerFlow.
  assert.deepEqual(getFeature('sendingDomain').values, [false, 'ownDomain', 'dedicatedDomain', 'dedicatedDomain']);
  assert.deepEqual(getFeature('marketing').values, [false, true, true, true]);
  // Tests A/B : même droit que les conditions sur les interactions (AbTestGuard de l'app).
  assert.deepEqual(getFeature('abTests').values, getFeature('conditions').values);
  assert.deepEqual(getFeature('templateLibrary').values, [true, true, true, true]);
});

test('aucune valeur écrite en dur dans une langue : « illimité » passe par la traduction', () => {
  const texts = features.flatMap((f) => f.values).filter((v) => typeof v === 'string');
  assert.deepEqual([...new Set(texts)].sort(), ['dedicatedDomain', 'ownDomain', 'unlimited']);
  assert.deepEqual(fr.pricing.comparison.values, { unlimited: 'illimités', ownDomain: 'Votre domaine', dedicatedDomain: 'Domaine dédié' });
  assert.deepEqual(en.pricing.comparison.values, { unlimited: 'unlimited', ownDomain: 'Your domain', dedicatedDomain: 'Dedicated domain' });
});

test('modules complémentaires inclus : Illimités seul jusqu’au 31/12, puis 1 / 2 / tous', () => {
  const row = (phase: 'announce' | 'new') =>
    getComparisonGroups(phase).flatMap((g) => g.features).find((f) => f.key === 'addonsIncluded')!;
  assert.deepEqual(row('announce').values, [false, false, false, true]);
  assert.deepEqual(row('new').values, [false, 1, 2, true]);
  // Info-bulle propre à chaque phase, présente en FR et en EN.
  for (const messages of [fr, en]) {
    const tooltips = messages.pricing.comparison.tooltips as Record<string, { what?: string; example?: string }>;
    for (const phase of ['announce', 'new'] as const) {
      const key = row(phase).tooltipKey ?? row(phase).key;
      assert.ok(tooltips[key]?.what && tooltips[key]?.example, `${phase} : info-bulle ${key} manquante`);
    }
  }
  assert.notEqual(row('new').tooltipKey, undefined);
  // Les autres lignes ne bougent pas d’une phase à l’autre.
  const others = (phase: 'announce' | 'new') =>
    getComparisonGroups(phase).flatMap((g) => g.features).filter((f) => f.key !== 'addonsIncluded');
  assert.deepEqual(others('new'), others('announce'));
});
