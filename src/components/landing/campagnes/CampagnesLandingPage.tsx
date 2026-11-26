import { CampagnesDemoCta } from './CampagnesDemoCta';
import { CampagnesDuel } from './CampagnesDuel';
import { CampagnesExcerpt } from './CampagnesExcerpt';
import { CampagnesFaq } from './CampagnesFaq';
import { CampagnesFinalCta } from './CampagnesFinalCta';
import { CampagnesFooter } from './CampagnesFooter';
import { CampagnesGains } from './CampagnesGains';
import { CampagnesHeader } from './CampagnesHeader';
import { CampagnesHero } from './CampagnesHero';
import { CampagnesInside } from './CampagnesInside';
import { CampagnesStickyCta } from './CampagnesStickyCta';

/**
 * Assemblage de la landing du livre blanc n°4, dans l'ordre de la maquette
 * validée le 26/11/2026 : promesse et capture, bénéfices chiffrés, extrait du
 * calendrier, fêtes contre autres campagnes, contenu du guide, pont vers le
 * rendez-vous, capture finale, objections. Aucune section « limites » : elles
 * sont dans le PDF, la page renvoie à la méthode par une ligne discrète.
 *
 * L'attribut `data-lp` porte les jetons de couleur définis dans globals.css.
 * Composant serveur : seuls les blocs interactifs (formulaire, liens suivis)
 * sont des composants client. Aucune animation d'entrée sur la page.
 */
export function CampagnesLandingPage({ locale }: { locale: string }) {
  return (
    <div data-lp="campagnes" className="bg-[var(--up-bg)] text-[var(--up-ink)]">
      <CampagnesHeader />
      <main>
        <CampagnesHero />
        <CampagnesGains />
        <CampagnesExcerpt />
        <CampagnesDuel />
        <CampagnesInside />
        <CampagnesDemoCta />
        <CampagnesFinalCta />
        <CampagnesFaq />
      </main>
      <CampagnesFooter locale={locale} />
      <CampagnesStickyCta />
    </div>
  );
}
