import { CAMPAIGNS, type TempsFortCode } from './calendrier-marketing';

/**
 * Chiffres et calendrier du guide « Remplir l'hôtel toute l'année » (livre blanc
 * n°4) et de sa page de capture.
 *
 * Source des chiffres TriggerFlow : le rapport d'analyse du dépôt triggerflow,
 * `docs/analyses/2026-11-roi-campagnes.md` (chantier c-be882ca0), envois de
 * janvier 2025 à octobre 2026. Deux sortes de chiffres, à ne pas confondre :
 * - médianes par hôtel, en euros de réservations ASSOCIÉES pour 1 000 envois :
 *   565 (repère), 1 591 (quart du haut), 913 (Saint-Valentin), 806 (janvier) ;
 * - totaux rapportés aux envois, tous hôtels ensemble : 780 € de commandes pour
 *   1 000 messages avant l'arrivée, 16 contre 9 réservations pour 10 000 contacts.
 * Réservation associée : créée dans les 28 jours qui suivent l'envoi par un client
 * qui a ouvert, cliqué, lu ou répondu, au dernier contact. Le nombre d'hôtels de
 * l'étude n'est jamais affiché (décision du pilote, 14/12/2026).
 *
 * Les textes sont dans `messages/{fr,en}.json`, namespace `lpCampagnes`.
 */
export const CAMPAGNES_FIGURES = {
  /** Médiane par hôtel, tous envois. */
  median: 565,
  /** Quart des hôtels qui font le mieux. */
  q3: 1591,
  /** Janvier, le meilleur mois. */
  january: 806,
  /** Saint-Valentin. */
  valentines: 913,
  /** Commandes pour 1 000 messages avant l'arrivée (total). */
  preArrival: 780,
  /** Réservations après une fête rapportées aux autres campagnes (16 contre 9). */
  holidayRatio: 1.8,
  /** Délai moyen d'une réservation directe en France (D-EDGE, 2026). */
  directLeadDays: 47,
} as const;

/**
 * Calendrier 2027 de la page, dans l'ordre d'envoi. Les trois campagnes
 * `featured` sont montrées en entier (quand, à qui, objet), les autres en titre.
 * Les codes et les dates d'envoi viennent de `calendrier-marketing.ts` : le
 * calendrier du site et celui du guide ne peuvent pas diverger.
 */
export const CAMPAGNES_CALENDAR: ReadonlyArray<{ code: TempsFortCode; featured?: boolean }> = [
  { code: 'valentines_day', featured: true },
  { code: 'mothers_day_voucher', featured: true },
  { code: 'black_friday_voucher', featured: true },
  { code: 'early_booking_summer' },
  { code: 'spring_holidays' },
  { code: 'ascension_bridge' },
  { code: 'last_rooms_july' },
  { code: 'late_season' },
  { code: 'toussaint_holidays' },
  { code: 'corporate_year_end' },
  { code: 'new_year_eve' },
  { code: 'last_minute_gift' },
];

/** Année du calendrier présenté par le guide. */
export const CAMPAGNES_YEAR = 2027;

/** Mois d'envoi (1 à 12) d'un temps fort en 2027 : première date de son `send`. */
export function campagneSendMonth(code: TempsFortCode): number {
  const campaign = CAMPAIGNS.find((c) => c.id === `${code}-${CAMPAGNES_YEAR}`);
  const date = campaign?.send.match(/\{date:(\d{4})-(\d{2})-\d{2}\}/);
  if (!date) throw new Error(`Pas de date d'envoi ${CAMPAGNES_YEAR} pour ${code}`);
  return Number(date[2]);
}

/** Nom du mois dans la langue de la page (« janvier », "January"). */
export function monthName(month: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(CAMPAGNES_YEAR, month - 1, 15));
}

export function formatEuros(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
}

export function formatRatio(value: number, locale: string): string {
  return `× ${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)}`;
}
