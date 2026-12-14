import { useTranslations } from 'next-intl';
import { sectionY, wrap } from './primitives';

const QUESTIONS = ['free', 'tool', 'time', 'small'] as const;

/** Les objections avant le formulaire, réponses visibles sans clic (maquette v2). */
export function CampagnesFaq() {
  const t = useTranslations('lpCampagnes.faq');

  return (
    <section className={sectionY}>
      <div className={wrap}>
        <h2 className="mb-8 text-[30px] font-medium leading-[1.1] tracking-[-0.03em] lg:text-[46px]">{t('title')}</h2>
        <div className="grid gap-x-14 md:grid-cols-2">
          {QUESTIONS.map((key) => (
            <div key={key} className="border-t border-[var(--up-line)] py-[18px]">
              <h3 className="text-[17px] font-medium">{t(`items.${key}.q`)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--up-ink-soft)]">{t(`items.${key}.a`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
