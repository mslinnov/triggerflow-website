/**
 * Campagnes e-mail des fêtes (/fr/campagnes-email-fetes) : les 12 modèles dans l'ordre d'envoi, puis 3 exclusifs à la page.
 *
 * Les fichiers de chaque campagne (`.html`, `.mjml`, `.json`) vivent dans src/data/calendrier-mjml/fetes/<code>.*,
 * exportés par l'app comme ceux du calendrier marketing.
 * Tant qu'un export manque, la page affiche un aperçu de repli et masque « Copier le modèle ».
 * Aucun chiffre promis ici : seulement des dates de calendrier.
 */

import { brand } from '@/data/brand';

export const FETES_CODES = [
  'christmas_gift_voucher',
  'christmas_gift_shared',
  'december_cocooning',
  'new_year_eve',
  'winter_gift_voucher',
  'new_year_eve_stay',
  'new_year_eve_quiet',
  'holidays_last_minute',
  'season_greetings',
  'holidays_upsell_list',
  'new_year_wishes_offer',
  'new_year_recap',
] as const;

/** Les 7 cartes de l'éventail du héros (CSS calé sur 7) : les premiers modèles de la page. */
export const FETES_HERO_CODES: readonly FeteCode[] = [
  'christmas_gift_voucher',
  'december_cocooning',
  'new_year_eve',
  'new_year_eve_stay',
  'holidays_last_minute',
  'season_greetings',
  'new_year_wishes_offer',
];

/**
 * Les 3 modèles exclusifs à la page (section #exclusifs) : hors du héros et de la page « Créer » de l'app, mais connus du catalogue de l'app (activation, statistiques).
 */
export const FETES_EXCLUSIFS_CODES = ['holidays_family_room', 'holidays_next_year', 'christmas_wishlist'] as const;

/** Tous les codes de la page : les 12, puis les 3 exclusifs. */
export const TOUS_FETES_CODES = [...FETES_CODES, ...FETES_EXCLUSIFS_CODES] as const;
export type FeteCode = (typeof TOUS_FETES_CODES)[number];

/**
 * Style des campagnes : « fetes », style de la bibliothèque des modèles sur mesure de l'app. C'est aussi le nom
 * du dossier d'export (src/data/calendrier-mjml/fetes/), hors des cinq thèmes du calendrier (MJML_THEMES).
 */
export const FETES_STYLE = 'fetes';
export type FeteStyle = typeof FETES_STYLE;

export interface CampagneFete {
  code: FeteCode;
  nom: string;
  periode: string;
  /** Libellé court de l'étiquette posée sur l'aperçu du héros. */
  periodeCourte: string;
  objet: string;
  pourquoi: string;
  style: FeteStyle;
  /** Modèle exclusif à la page (section #exclusifs), absent du héros. */
  exclusif?: true;
}

export const CAMPAGNES_FETES: readonly CampagneFete[] = [
  {
    code: 'christmas_gift_voucher',
    nom: 'Bons cadeaux de Noël',
    periode: 'Fin novembre, début décembre',
    periodeCourte: 'Fin novembre',
    objet: 'Offrez une nuit chez nous pour Noël',
    pourquoi:
      "Le cadeau des retardataires : une nuit, un dîner ou un soin, envoyé par e-mail. À lancer avant que vos clients n'aient fini leurs achats.",
    style: FETES_STYLE,
  },
  {
    code: 'christmas_gift_shared',
    nom: 'Le cadeau à plusieurs mains',
    periode: 'Début décembre',
    periodeCourte: 'Début décembre',
    objet: "Le cadeau qu'on offre à plusieurs",
    pourquoi:
      "Un week-end chez vous, offert à plusieurs : l'e-mail fait le calcul de la part de chacun. Vos clients le transfèrent à ceux qui participent, une seule personne commande le bon cadeau.",
    style: FETES_STYLE,
  },
  {
    code: 'december_cocooning',
    nom: 'Séjour cocooning de décembre',
    periode: 'Début décembre',
    periodeCourte: 'Début décembre',
    objet: 'Décembre, la saison du cocooning',
    pourquoi: 'Pour remplir les week-ends calmes de décembre avant les fêtes : une escapade au chaud, à deux ou entre amis.',
    style: FETES_STYLE,
  },
  {
    code: 'new_year_eve',
    nom: 'Tables de Noël et du réveillon',
    periode: 'Début décembre',
    periodeCourte: 'Début décembre',
    objet: 'Noël et Nouvel An : votre table vous attend',
    pourquoi:
      'Le programme du restaurant, du 24 au 1er janvier, avec la chambre pour rester dormir. Les tables du 24 et du 31 partent les premières.',
    style: FETES_STYLE,
  },
  {
    code: 'winter_gift_voucher',
    nom: 'Offrez février',
    periode: 'Mi-décembre',
    periodeCourte: 'Mi-décembre',
    objet: 'Et si vous offriez février ?',
    pourquoi:
      "Le bon cadeau d'hiver, avec une attention offerte, valable sur vos mois calmes. Un cadeau de dernière minute pour vos clients, des nuits de février pour vous.",
    style: FETES_STYLE,
  },
  {
    code: 'new_year_eve_stay',
    nom: 'Le 31 chez nous',
    periode: 'Mi-décembre',
    periodeCourte: 'Mi-décembre',
    objet: 'Le 31, dînez et dormez chez nous',
    pourquoi: "Le forfait de la Saint-Sylvestre : le dîner, la nuit et le brunch du 1er. Pour ceux qui n'ont pas encore de plan.",
    style: FETES_STYLE,
  },
  {
    code: 'new_year_eve_quiet',
    nom: 'Le réveillon sans compte à rebours',
    periode: 'Mi-décembre',
    periodeCourte: 'Mi-décembre',
    objet: 'Un réveillon sans compte à rebours',
    pourquoi:
      "Pour ceux qui fuient les cotillons : un dîner servi sans hâte, la chambre à l'étage et un brunch tardif. Une autre clientèle que celle du grand dîner du 31.",
    style: FETES_STYLE,
  },
  {
    code: 'holidays_last_minute',
    nom: 'Dernières chambres des fêtes',
    periode: 'Du 18 au 26 décembre',
    periodeCourte: 'Du 18 au 26',
    objet: 'Il reste des chambres entre Noël et le Nouvel An',
    pourquoi:
      'La semaine entre les deux fêtes se remplit tard. Un e-mail court avec les dates encore libres et le lien de réservation directe.',
    style: FETES_STYLE,
  },
  {
    code: 'season_greetings',
    nom: 'Carte de vœux',
    periode: 'Vers le 20 décembre',
    periodeCourte: 'Vers le 20',
    objet: 'Merci pour cette année',
    pourquoi: "Un merci sans offre, signé par la direction. L'e-mail que vos clients lisent jusqu'au bout, et qui prépare les suivants.",
    style: FETES_STYLE,
  },
  {
    code: 'holidays_upsell_list',
    nom: "Ce que vous n'aurez pas à faire",
    periode: "Quelques jours avant l'arrivée",
    periodeCourte: "Avant l'arrivée",
    objet: "Voici ce que vous n'aurez pas à faire",
    pourquoi:
      "À vos clients qui passent les fêtes chez vous : le dîner du réveillon, le champagne en chambre, le départ tardif. Chaque corvée évitée est une option qui s'ajoute au séjour.",
    style: FETES_STYLE,
  },
  {
    code: 'new_year_wishes_offer',
    nom: 'Vœux et offre de janvier',
    periode: 'Première semaine de janvier',
    periodeCourte: 'Début janvier',
    objet: 'Bonne année, et une attention pour janvier',
    pourquoi: 'Janvier est calme : des vœux, puis une attention pour vos clients fidèles qui reviennent avant la fin du mois.',
    style: FETES_STYLE,
  },
  {
    code: 'new_year_recap',
    nom: 'Notre année, racontée',
    periode: 'Première semaine de janvier',
    periodeCourte: 'Début janvier',
    objet: 'Bonne année. Voici la nôtre.',
    pourquoi:
      "Des vœux qui racontent votre année en quelques chiffres (petits-déjeuners servis, parapluies prêtés), avec les vôtres à la place des nôtres. Puis une offre pour ouvrir janvier.",
    style: FETES_STYLE,
  },
];

/** Les 3 modèles exclusifs, dans l'ordre d'envoi. Aucun chiffre promis : seulement des dates de calendrier. */
export const CAMPAGNES_FETES_EXCLUSIVES: readonly CampagneFete[] = [
  {
    code: 'holidays_family_room',
    nom: "La chambre d'amis du quartier",
    periode: 'Début décembre',
    periodeCourte: 'Début décembre',
    objet: 'Votre famille arrive pour Noël ?',
    pourquoi:
      'Pour les habitants de votre ville qui reçoivent leur famille : le canapé ne suffira pas. Ils réservent pour leurs parents, ou transfèrent le message à ceux qui viennent.',
    style: FETES_STYLE,
    exclusif: true,
  },
  {
    code: 'christmas_wishlist',
    nom: 'Votre liste au Père Noël',
    periode: 'Mi-décembre',
    periodeCourte: 'Mi-décembre',
    objet: 'Glissez une nuit chez nous dans votre liste au Père Noël',
    pourquoi:
      "Une lettre au Père Noël que vos fidèles transfèrent à qui cherche leur cadeau. L'acheteur du bon cadeau est un nouveau contact pour votre fichier.",
    style: FETES_STYLE,
    exclusif: true,
  },
  {
    code: 'holidays_next_year',
    nom: "Mêmes dates, l'an prochain",
    periode: 'Juste après leur départ',
    periodeCourte: 'Après le départ',
    objet: "Même chambre, mêmes dates, l'an prochain ?",
    pourquoi:
      'À vos clients des fêtes, quelques jours après leur départ, quand le séjour est encore frais : ils gardent leur chambre pour les fêtes suivantes.',
    style: FETES_STYLE,
    exclusif: true,
  },
];

export function isFeteCode(value: unknown): value is FeteCode {
  return typeof value === 'string' && (TOUS_FETES_CODES as readonly string[]).includes(value);
}

const UTM = 'utm_source=site&utm_medium=campagnes-fetes&utm_campaign=campagnes-fetes';

/** Écran « Créer à partir du modèle » de l'app : copie le modèle à la charte de l'hôtel sélectionné. */
export function feteActivateUrl(campagne: CampagneFete): string {
  return `https://app.trigger-flow.com/email-templates/library/activate?type=${campagne.code}&style=${campagne.style}&${UTM}&utm_content=${campagne.code}`;
}

/** Démo depuis la page : les UTM de la visite (flyer) les remplacent au clic (DemoClickTracker). */
export function feteDemoUrl(content: string): string {
  return `${brand.demoUrl}?${UTM}&utm_content=${content}`;
}

/** Adresse de l'aperçu (route du calendrier, étendue aux codes des fêtes) ; 404 tant que l'export manque. */
export function fetePreviewUrl(campagne: CampagneFete): string {
  return `/api/calendrier/modele/${campagne.code}/apercu?theme=${FETES_STYLE}`;
}

export function feteFileUrl(campagne: CampagneFete, format: 'html' | 'mjml', download = false): string {
  return `/api/calendrier/modele/${campagne.code}/${format}?theme=${FETES_STYLE}${download ? '&telecharger=1' : ''}`;
}
