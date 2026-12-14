import { useLocale, useTranslations } from 'next-intl';
import { CAMPAGNES_CALENDAR, campagneSendMonth, monthName } from '@/data/campagnes';
import type { TempsFortCode } from '@/data/calendrier-marketing';
import { nightButton, wrap } from './primitives';

/**
 * Calendrier 2027 sur panneau nuit : trois campagnes en entier (quand, à qui,
 * objet), les neuf autres en titre avec leur mois d'envoi. Les codes et les mois
 * viennent de `calendrier-marketing.ts`, les libellés des messages.
 */
export function CampagnesCalendar() {
  const t = useTranslations('lpCampagnes.calendar');
  const locale = useLocale();
  const sendIn = (code: TempsFortCode) => t('sendIn', { month: monthName(campagneSendMonth(code), locale) });
  const featured = CAMPAGNES_CALENDAR.filter((c) => c.featured);
  const rest = CAMPAGNES_CALENDAR.filter((c) => !c.featured).sort(
    (a, b) => campagneSendMonth(a.code) - campagneSendMonth(b.code)
  );

  return (
    <section className="bg-[var(--cp-night)] py-16 text-[#EEF6F4] lg:py-[104px]">
      <div className={wrap}>
        <h2 className="mb-3.5 text-balance text-[30px] font-medium leading-[1.1] tracking-[-0.03em] lg:text-[46px] lg:leading-[1.06]">
          {t('titleLead')} <span className="text-[#4FC2B8]">{t('titleAccent')}</span>
        </h2>
        <p className="max-w-[600px] text-lg leading-relaxed text-[#CCE2E1]">{t('lead')}</p>

        <div className="mt-10 grid gap-3 md:grid-cols-3">
          {featured.map(({ code }) => (
            <article key={code} className="rounded-2xl border border-white/15 bg-[var(--cp-night-2)] p-[22px]">
              <p className="text-xs uppercase tracking-[0.1em] text-[#4FC2B8]">{sendIn(code)}</p>
              <h3 className="mb-3 mt-2 text-[19px] font-medium leading-snug">{t(`items.${code}.title`)}</h3>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
                <dt className="text-[#A9C9C5]">{t('when')}</dt>
                <dd>{t(`items.${code}.when`)}</dd>
                <dt className="text-[#A9C9C5]">{t('who')}</dt>
                <dd>{t(`items.${code}.who`)}</dd>
              </dl>
              <p className="mt-3 border-t border-white/15 pt-2.5 text-sm">{t(`items.${code}.subject`)}</p>
            </article>
          ))}
        </div>

        <ul className="mt-7 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map(({ code }) => (
            <li key={code} className="flex flex-wrap gap-x-3 border-t border-white/15 py-3 text-[15px]">
              <span className="min-w-[150px] text-[#A9C9C5]">{sendIn(code)}</span>
              {t(`items.${code}.title`)}
            </li>
          ))}
        </ul>

        <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href="#guide" className={nightButton}>
            {t('cta')}
          </a>
          <p className="text-sm text-[#CCE2E1]">{t('ctaNote')}</p>
        </div>
      </div>
    </section>
  );
}
