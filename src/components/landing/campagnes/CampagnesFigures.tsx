import { useLocale, useTranslations } from 'next-intl';
import { CAMPAGNES_FIGURES, formatEuros, formatRatio } from '@/data/campagnes';
import { Figure, Heading2, Lead, primaryButton, sectionY, wrap } from './primitives';

/** Trois chiffres, sans répéter les 565 € du héros, puis un bouton vers le formulaire. */
export function CampagnesFigures() {
  const t = useTranslations('lpCampagnes.figures');
  const locale = useLocale();
  const items = [
    { key: 'best', value: formatEuros(CAMPAGNES_FIGURES.q3, locale) },
    { key: 'holiday', value: formatRatio(CAMPAGNES_FIGURES.holidayRatio, locale) },
    { key: 'delay', value: t('days', { count: CAMPAGNES_FIGURES.directLeadDays }) },
  ] as const;

  return (
    <section className={sectionY}>
      <div className={wrap}>
        <Heading2 lead={t('titleLead')} accent={t('titleAccent')} />
        <Lead>{t('lead')}</Lead>

        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-14">
          {items.map(({ key, value }) => (
            <div key={key}>
              <Figure className="text-[56px] lg:text-[64px]">{value}</Figure>
              <h3 className="mt-3.5 text-[19px] font-medium">{t(`items.${key}.title`)}</h3>
              <p className="mt-1.5 text-[15px] text-[var(--up-ink-soft)]">{t(`items.${key}.text`)}</p>
            </div>
          ))}
        </div>

        <a href="#guide" className={`${primaryButton} mt-10`}>
          {t('cta')}
        </a>
      </div>
    </section>
  );
}
