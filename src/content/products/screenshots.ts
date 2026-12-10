import type { L } from './types';

/** Vraies captures de l'application (compte de démo), affichées sous « Comment ça marche ». */
export interface ProductScreenshot {
  src: string;
  width: number;
  height: number;
  alt: L;
}

export const productScreenshots: Record<string, ProductScreenshot> = {
  flows: { src: '/images/homepage/workflow-builder.webp', width: 2800, height: 1726, alt: { fr: 'Éditeur de flows TriggerFlow : déclencheur 3 jours avant l’arrivée, conditions et envois par canal', en: 'TriggerFlow flow editor: trigger 3 days before arrival, conditions and sends per channel' } },
  crm: { src: '/images/app/crm-guest.webp', width: 1400, height: 850, alt: { fr: 'Fiche client TriggerFlow : historique des messages, réservations et formulaires', en: 'TriggerFlow guest profile: message history, bookings and forms' } },
  inbox: { src: '/images/homepage/hub-inbox.webp', width: 1600, height: 999, alt: { fr: 'Messagerie unifiée TriggerFlow : e-mails, SMS et WhatsApp dans une seule boîte', en: 'TriggerFlow unified inbox: email, SMS and WhatsApp in one place' } },
  forms: { src: '/images/homepage/form-builder.webp', width: 2024, height: 1248, alt: { fr: 'Éditeur de formulaires TriggerFlow avec pages, conditions et offres', en: 'TriggerFlow form editor with pages, conditions and offers' } },
  reviews: { src: '/images/homepage/review-dashboard.webp', width: 1600, height: 999, alt: { fr: 'Tableau de bord des avis TriggerFlow : notes par plateforme et réponses', en: 'TriggerFlow reviews dashboard: ratings per platform and replies' } },
  upsell: { src: '/images/app/upsell-stats.webp', width: 1400, height: 850, alt: { fr: 'Statistiques de ventes TriggerFlow : chiffre d’affaires, ventes et panier moyen', en: 'TriggerFlow sales statistics: revenue, sales and average basket' } },
  analytics: { src: '/images/app/analytics-distribution.webp', width: 1400, height: 850, alt: { fr: 'Statistiques TriggerFlow : part du direct, panier direct contre OTA et commissions estimées', en: 'TriggerFlow analytics: direct share, direct vs OTA basket and estimated commissions' } },
  voice: { src: '/images/app/calls-callbacks.webp', width: 1448, height: 840, alt: { fr: 'Appels TriggerFlow : appels reçus, manqués, messages vocaux transcrits et traduits, rappels', en: 'TriggerFlow calls: received, missed, transcribed and translated voicemails, callbacks' } },
  housekeeping: { src: '/images/app/housekeeping.webp', width: 1448, height: 820, alt: { fr: 'Housekeeping TriggerFlow : état des chambres en temps réel, par bâtiment et par étage', en: 'TriggerFlow housekeeping: real-time room status by building and floor' } },
  pay: { src: '/images/app/payments.webp', width: 1448, height: 820, alt: { fr: 'Paiements TriggerFlow : total encaissé, transactions et statut par client', en: 'TriggerFlow payments: total collected, transactions and status per guest' } },
  b2b: { src: '/images/app/b2b-pipeline.webp', width: 1448, height: 820, alt: { fr: 'Pipeline commercial TriggerFlow : affaires par étape, montants et prochaines actions', en: 'TriggerFlow sales pipeline: deals by stage, amounts and next actions' } },
  events: { src: '/images/app/event-wedding.webp', width: 1400, height: 850, alt: { fr: 'Événements TriggerFlow : séminaires, mariages et groupes avec leurs participants', en: 'TriggerFlow events: seminars, weddings and groups with their attendees' } },
};
