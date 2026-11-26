import { useTranslations } from 'next-intl';
import { Heading2, wrap } from './primitives';

/** Les deux premières restent ouvertes : ce sont les deux freins avant le formulaire. */
const QUESTIONS = [
  { key: 'free', open: true },
  { key: 'tool', open: true },
  { key: 'source', open: false },
  { key: 'time', open: false },
  { key: 'measure', open: false },
] as const;

/**
 * Objections avant le téléchargement, en `<details>` natifs : ouverture au
 * clavier et au lecteur d'écran sans script, ouvertes d'office comme sur la
 * maquette validée.
 */
export function CampagnesFaq() {
  const t = useTranslations('lpCampagnes.faq');

  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className={`${wrap} grid gap-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16`}>
        <Heading2 lead={t('titleLead')} accent={t('titleAccent')} />
        <div>
          {QUESTIONS.map(({ key, open }) => (
            <details key={key} open={open} className="group border-t border-[var(--up-line)] py-[18px]">
              <summary className="cursor-pointer list-none text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                {t(`items.${key}.q`)}
              </summary>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--up-ink-soft)]">{t(`items.${key}.a`)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
