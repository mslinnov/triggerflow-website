/**
 * Chiffres du livre blanc n°4 « Ce que rapporte vraiment une campagne ».
 *
 * Source unique : le rapport d'analyse du dépôt triggerflow,
 * `docs/analyses/2026-11-roi-campagnes.md` (chantier c-be882ca0), données de la
 * production collectées en lecture seule le 25/11/2026, envois de janvier 2025 à
 * octobre 2026. Chaque montant est une médiane par hôtel (hôtels d'au moins
 * 500 envois dans la case), en euros de réservations ASSOCIÉES pour 1 000 envois :
 * réservation créée dans les 28 jours par un client qui a ouvert, cliqué, lu ou
 * répondu, au dernier contact. Associées, pas causées : la page ne dit jamais
 * « générées ».
 *
 * Les textes sont dans `messages/{fr,en}.json`, namespace `lpCampagnes`.
 */

/** Repère principal (rapport, synthèse 1 et tableau par canal). */
export const CAMPAGNES_BENCHMARK = {
  median: 565,
  q1: 94,
  q3: 1591,
  hotels: 46,
  sendsMillions: 1.2,
} as const;

/** Les six bénéfices du guide, dans l'ordre de la maquette validée. */
export const CAMPAGNES_GAINS = [
  // Synthèse 1 : médiane tous canaux.
  { id: 'benchmark', figure: { kind: 'euros', value: 565 } },
  // Synthèse 4 : Saint-Valentin, médiane 913 € (7 hôtels).
  { id: 'holiday', figure: { kind: 'euros', value: 913 } },
  // Tableau par mois : janvier, médiane 806 € (18 hôtels).
  { id: 'month', figure: { kind: 'euros', value: 806 } },
  // Synthèse 6 : 138 139 € de commandes pour 177 111 messages avant l'arrivée (53 hôtels).
  { id: 'preArrival', figure: { kind: 'euros', value: 780 } },
  // Synthèse 3 : 16 réservations contre 9 pour 10 000 contacts, soit 1,8.
  { id: 'bookings', figure: { kind: 'ratio', value: 1.8 } },
  { id: 'plan', figure: { kind: 'plan' } },
] as const;

export type CampagnesGainId = (typeof CAMPAGNES_GAINS)[number]['id'];

/**
 * Médiane par mois de la date d'envoi (rapport, « Campagnes par mois »). Février est
 * masqué dans le rapport (moins de 5 hôtels) : `null`, jamais 0.
 * Seul janvier est chiffré sur la page ; les autres mois ne donnent que la hauteur
 * des barres, sous le voile « dans le guide ».
 */
export const CAMPAGNES_MONTHS: ReadonlyArray<{ month: number; median: number | null; hotels: number | null }> = [
  { month: 1, median: 806, hotels: 18 },
  { month: 2, median: null, hotels: null },
  { month: 3, median: 218, hotels: 15 },
  { month: 4, median: 147, hotels: 12 },
  { month: 5, median: 421, hotels: 15 },
  { month: 6, median: 262, hotels: 10 },
  { month: 7, median: 344, hotels: 16 },
  { month: 8, median: 308, hotels: 12 },
  { month: 9, median: 103, hotels: 12 },
  { month: 10, median: 46, hotels: 16 },
  { month: 11, median: 355, hotels: 8 },
  { month: 12, median: 341, hotels: 10 },
];

/**
 * Fêtes du calendrier contre les autres campagnes (rapport, tableau du même nom) :
 * réservations pour 10 000 clients contactés, quart inférieur pour 1 000 envois.
 */
export const CAMPAGNES_DUEL = {
  holidays: { bookingsPer10k: 16, q1: 197, hotels: 21 },
  others: { bookingsPer10k: 9, q1: 65, hotels: 38 },
} as const;

/** Format euros sans décimale, à la locale de la page (« 565 € », « €565 »). */
export function formatEuros(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
}

/** Rapport « × 1,8 » à une décimale. */
export function formatRatio(value: number, locale: string): string {
  return `× ${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)}`;
}
