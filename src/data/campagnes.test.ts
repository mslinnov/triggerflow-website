import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { TEMPS_FORT_CODES } from './calendrier-marketing';
import { CAMPAGNES_CALENDAR, campagneSendMonth, monthName } from './campagnes';

const messages = (locale: string) =>
  JSON.parse(readFileSync(join(process.cwd(), 'messages', `${locale}.json`), 'utf8')) as Record<string, unknown>;
const texts = (value: unknown): string[] =>
  typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(texts) : [];

test('le calendrier de la page couvre les douze temps forts, chacun avec un mois d’envoi en 2027', () => {
  assert.deepEqual(CAMPAGNES_CALENDAR.map((c) => c.code).sort(), [...TEMPS_FORT_CODES].sort());
  assert.equal(campagneSendMonth('valentines_day'), 1);
  assert.equal(campagneSendMonth('mothers_day_voucher'), 5);
  assert.equal(campagneSendMonth('black_friday_voucher'), 11);
  assert.equal(monthName(1, 'fr'), 'janvier');
  assert.equal(monthName(1, 'en'), 'January');
});

test('le calendrier du guide PDF suit les mois d’envoi du calendrier marketing', () => {
  const corps = readFileSync(join(process.cwd(), 'docs/livres-blancs/campagnes/source/corps.html'), 'utf8');
  const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const titres = { valentines_day: 'Saint-Valentin', last_rooms_july: 'Dernières chambres de juillet', corporate_year_end: "Fin d'année des entreprises" } as const;
  for (const [code, titre] of Object.entries(titres)) {
    const ligne = `<tr><td>${mois[campagneSendMonth(code as keyof typeof titres) - 1]}</td><td>${titre}</td>`;
    assert.ok(corps.includes(ligne), `ligne absente du calendrier du guide : ${ligne}`);
  }
});

test('la page et le guide ne montrent ni nombre d’hôtels étudiés ni tiret cadratin', () => {
  const corps = readFileSync(join(process.cwd(), 'docs/livres-blancs/campagnes/source/corps.html'), 'utf8');
  for (const locale of ['fr', 'en']) {
    const m = messages(locale);
    const all = [...texts(m.lpCampagnes), ...texts((m.guides as { items: Record<string, unknown> }).items.campagnes)];
    for (const s of all) {
      assert.doesNotMatch(s, /\d+\s*(hôtels|hotels)/i, `${locale} : ${s}`);
      assert.ok(!s.includes('—'), `${locale} : ${s}`);
    }
  }
  assert.doesNotMatch(corps, /\d+\s*hôtels/);
  assert.ok(!corps.includes('—'));
});

test('chaque temps fort de la page a ses libellés en français et en anglais', () => {
  for (const locale of ['fr', 'en']) {
    const items = (messages(locale).lpCampagnes as { calendar: { items: Record<string, Record<string, string>> } }).calendar.items;
    for (const { code, featured } of CAMPAGNES_CALENDAR) {
      assert.ok(items[code]?.title, `${locale} ${code}`);
      if (featured) for (const k of ['when', 'who', 'subject']) assert.ok(items[code][k], `${locale} ${code}.${k}`);
    }
  }
});
