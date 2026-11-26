import { CAMPAGNES_BENCHMARK } from './campagnes';

/**
 * Les livres blancs TriggerFlow, listés sur /ressources/guides, chacun vers sa
 * page de capture (la même que celle des annonces). Le plus récent en tête, avec
 * le badge « Nouveau ». Les textes sont dans `messages/{fr,en}.json`, namespace
 * `guides.items`.
 *
 * La page du salon (`equiphotel.ts`) garde sa propre liste : elle porte des UTM
 * du salon et ne montre que les trois guides disponibles à l'époque.
 */
export type LivreBlancId = 'campagnes' | 'clientsOta' | 'revenus' | 'avis';

export interface LivreBlanc {
  id: LivreBlancId;
  /** Chemin de la page de capture, sans la langue. */
  path: string;
  /** Chiffre phare : montant en euros (formaté à la locale) ou texte du namespace. */
  figure?: { kind: 'euros'; value: number } | { kind: 'message' };
  isNew?: boolean;
}

export const LIVRES_BLANCS: LivreBlanc[] = [
  {
    id: 'campagnes',
    path: '/lp/campagnes-hotel-livre-blanc',
    figure: { kind: 'euros', value: CAMPAGNES_BENCHMARK.median },
    isNew: true,
  },
  { id: 'clientsOta', path: '/lp/clients-ota-hotel-livre-blanc', figure: { kind: 'message' } },
  { id: 'revenus', path: '/lp/upsell-hotel-livre-blanc' },
  { id: 'avis', path: '/lp/post-sejour-hotel-livre-blanc' },
];
