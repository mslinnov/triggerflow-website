import { CampagnesCalendar } from './CampagnesCalendar';
import { CampagnesFaq } from './CampagnesFaq';
import { CampagnesFigures } from './CampagnesFigures';
import { CampagnesFinalCta } from './CampagnesFinalCta';
import { CampagnesFooter } from './CampagnesFooter';
import { CampagnesHeader } from './CampagnesHeader';
import { CampagnesHero } from './CampagnesHero';
import { CampagnesInside } from './CampagnesInside';
import { CampagnesPlan } from './CampagnesPlan';
import { CampagnesStickyCta } from './CampagnesStickyCta';

/**
 * Page de capture du guide « Remplir l'hôtel toute l'année », dans l'ordre de la
 * maquette v2 validée le 14/12/2026 : héros et formulaire, calendrier 2027
 * (sombre), plan par objectif, trois chiffres, contenu du guide, questions,
 * capture finale (sombre). Les réserves de méthode sont dans le PDF seulement.
 *
 * L'attribut `data-lp` porte les jetons de couleur définis dans globals.css.
 * Composant serveur : seuls le formulaire et la barre collante sont des
 * composants client. Aucune animation d'entrée sur la page.
 */
export function CampagnesLandingPage({ locale }: { locale: string }) {
  return (
    <div data-lp="campagnes" className="bg-[var(--up-bg)] text-[var(--up-ink)]">
      <CampagnesHeader />
      <main>
        <CampagnesHero />
        <CampagnesCalendar />
        <CampagnesPlan />
        <CampagnesFigures />
        <CampagnesInside />
        <CampagnesFaq />
        <CampagnesFinalCta />
      </main>
      <CampagnesFooter locale={locale} />
      <CampagnesStickyCta />
    </div>
  );
}
