/**
 * Source unique des prix : plans ET modules (`nextPrice` sert si une hausse est un jour annoncée).
 *
 * Consommée par la page /tarifs (affichage) ET par le schema Product/Offer
 * (`src/components/seo/JsonLd.tsx`). Un prix qui change ici se propage aux deux.
 * Les libellés et descriptions restent dans `messages/{locale}.json` (`pricing.plans.*`),
 * sauf ceux repris ci-dessous, que le JSON-LD doit rendre hors contexte React.
 */

export interface Plan {
  key: 'discovery' | 'communication' | 'conversion' | 'allInclusive';
  price: string;
  /** Conservé pour le mécanisme d'annonce ; égal à `price` tant qu'aucune hausse n'est prévue. */
  nextPrice: string;
  popular: boolean;
  /** Nombre de modules au choix inclus ; 'all' = tous les modules. */
  includedModules: number | 'all';
  /** Repris dans le JSON-LD, où les traductions next-intl ne sont pas disponibles. */
  name: { fr: string; en: string };
  description: { fr: string; en: string };
}

/**
 * Grille en vigueur depuis le 8 novembre 2026 (décision Soufiane) : Découverte 0 € (remise le 08/11/2026),
 * Communication 99 €, Conversion 179 €, Illimités 249 €. Noms des offres repris de Mounir le 10/12/2026. Le gratuit n'est pas un argument : CTA « Demander une démo ».
 * Les clés internes restent `communication` / `conversion` pour ne pas casser les traductions.
 */
export const PLANS: Plan[] = [
  {
    key: 'discovery',
    price: '0',
    nextPrice: '0',
    popular: false,
    includedModules: 0,
    name: { fr: 'Découverte', en: 'Discovery' },
    description: {
      fr: 'Pour découvrir TriggerFlow et lancer vos premiers scénarios clients.',
      en: 'To discover TriggerFlow and launch your first guest scenarios.',
    },
  },
  {
    key: 'communication',
    price: '99',
    nextPrice: '99',
    popular: false,
    includedModules: 1,
    name: { fr: 'Communication', en: 'Communication' },
    description: {
      fr: 'Le CRM, les segments, les automatisations et la messagerie unifiée, plus 1 module au choix.',
      en: 'The CRM, segments, automations and unified inbox, plus 1 module of your choice.',
    },
  },
  {
    key: 'conversion',
    price: '179',
    nextPrice: '179',
    popular: true,
    includedModules: 2,
    name: { fr: 'Conversion', en: 'Conversion' },
    description: {
      fr: 'Communication, plus les interactions clients, les formulaires et l’upsell, et 2 modules au choix.',
      en: 'Communication, plus guest interactions, forms and upselling, and 2 modules of your choice.',
    },
  },
  {
    key: 'allInclusive',
    price: '249',
    nextPrice: '249',
    popular: false,
    includedModules: 'all',
    name: { fr: 'Illimités', en: 'Unlimited' },
    description: {
      fr: 'Tous les modules inclus.',
      en: 'Every module included.',
    },
  },
];

export type AddonKey = 'reviews' | 'aiAgent' | 'housekeeping' | 'payments' | 'loyalty' | 'guestApp' | 'voice' | 'b2b';

export interface Addon {
  key: AddonKey;
  /** Prix d'aujourd'hui (HT, par mois et par établissement). */
  price: string;
  /** Égal à `price` : aucune évolution de prix n'est annoncée sur le site. */
  nextPrice: string;
  /** Prix d'appel d'une offre à paliers : affiché « à partir de ». */
  from?: boolean;
}

/**
 * Modules payants, grille transmise par Soufiane le 08/11/2026. Agent IA : palier 1 affiché « à partir de »
 * (palier 2 à 49 €). Téléphonie (Appel réception) : à partir de 39 €. B2B : Événements + comptes entreprises.
 */
export const ADDONS: Addon[] = [
  { key: 'reviews', price: '19', nextPrice: '19' },
  { key: 'aiAgent', price: '19', nextPrice: '19', from: true },
  { key: 'housekeeping', price: '29', nextPrice: '29' },
  { key: 'payments', price: '29', nextPrice: '29' },
  { key: 'loyalty', price: '39', nextPrice: '39' },
  { key: 'guestApp', price: '39', nextPrice: '39' },
  { key: 'voice', price: '39', nextPrice: '39', from: true },
  { key: 'b2b', price: '29', nextPrice: '29' },
];

/** Mécanisme d'annonce conservé pour un éventuel changement de prix futur (aucun annoncé aujourd'hui). */
export const ADDON_PRICE_CHANGE_AT = new Date('2027-01-01T00:00:00+01:00');

export function getAddonPricingPhase(now: Date = getPricingNow()): PricingPhase {
  return now.getTime() < ADDON_PRICE_CHANGE_AT.getTime() ? 'announce' : 'new';
}

/**
 * Entrée en vigueur de la grille actuelle (Communication / Conversion / Illimités), minuit heure de Paris.
 * Avant : on affiche la grille actuelle et on annonce la suivante.
 * Après : seule la nouvelle grille est affichée, sans annonce.
 */
export const PRICE_CHANGE_AT = new Date('2026-11-08T00:00:00+01:00');

export type PricingPhase = 'announce' | 'new';

/**
 * `PRICING_NOW` (ISO 8601) simule une date en local. Jamais en production.
 * À appeler au rendu, jamais au niveau module : le serveur de production est
 * un process long, une valeur calculée à l'import resterait figée.
 */
export function getPricingNow(): Date {
  const simulated = process.env.PRICING_NOW;
  return simulated ? new Date(simulated) : new Date();
}

export function getPricingPhase(now: Date = getPricingNow()): PricingPhase {
  return now.getTime() < PRICE_CHANGE_AT.getTime() ? 'announce' : 'new';
}

export interface DisplayPrice {
  price: string;
  /** Prochain prix, seulement pendant une période d'annonce et s'il change (aucun aujourd'hui). */
  upcomingPrice: string | null;
}

export type DisplayPlan = Omit<Plan, 'nextPrice'> & DisplayPrice;
export type DisplayAddon = Omit<Addon, 'nextPrice'> & DisplayPrice;

function resolvePrice(price: string, nextPrice: string, phase: PricingPhase): DisplayPrice {
  if (phase === 'new') return { price: nextPrice, upcomingPrice: null };
  return { price, upcomingPrice: nextPrice !== price ? nextPrice : null };
}

export function getDisplayPlans(phase: PricingPhase): DisplayPlan[] {
  return PLANS.map(({ nextPrice, ...plan }) => ({
    ...plan,
    ...resolvePrice(plan.price, nextPrice, phase),
  }));
}

export function getDisplayAddons(phase: PricingPhase): DisplayAddon[] {
  return ADDONS.map(({ nextPrice, ...addon }) => ({
    ...addon,
    ...resolvePrice(addon.price, nextPrice, phase),
  }));
}

/** Plus petit prix payant, pour les accroches « dès 99 €/mois ». */
export function getEntryPrice(phase: PricingPhase): string {
  const paid = getDisplayPlans(phase)
    .map((plan) => Number(plan.price))
    .filter((price) => price > 0);
  return String(Math.min(...paid));
}
