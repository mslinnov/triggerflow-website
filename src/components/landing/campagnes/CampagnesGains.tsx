import { useLocale, useTranslations } from 'next-intl';
import { CAMPAGNES_BENCHMARK, CAMPAGNES_GAINS, formatEuros, formatRatio } from '@/data/campagnes';
import { cn } from '@/lib/utils';
import { Figure, Heading2, Lead, Method, sectionY, wrap } from './primitives';

/**
 * Ce que l'hôtelier gagne à lire le guide : six bénéfices, chacun avec sa preuve
 * chiffrée. La dernière carte, sombre, est le plan à remplir.
 */
export function CampagnesGains() {
  const t = useTranslations('lpCampagnes.gains');
  const locale = useLocale();
  const quartiles = {
    q1: formatEuros(CAMPAGNES_BENCHMARK.q1, locale),
    q3: formatEuros(CAMPAGNES_BENCHMARK.q3, locale),
  };

  return (
    <section className={cn(sectionY, 'bg-[var(--up-bg-sunken)]')}>
      <div className={wrap}>
        <Heading2 lead={t('titleLead')} accent={t('titleAccent')} />
        <Lead className="mt-5">{t('lead')}</Lead>

        <ul className="mt-10 grid gap-4 md:grid-cols-2 min-[1100px]:grid-cols-3">
          {CAMPAGNES_GAINS.map(({ id, figure }) => {
            const plan = figure.kind === 'plan';
            const shown =
              figure.kind === 'euros'
                ? formatEuros(figure.value, locale)
                : figure.kind === 'ratio'
                  ? formatRatio(figure.value, locale)
                  : t('items.plan.figure');

            return (
              <li
                key={id}
                className={cn(
                  'flex flex-col gap-2.5 rounded-2xl border p-[26px]',
                  plan
                    ? 'border-[var(--cp-night)] bg-[var(--cp-night)] text-[#EEF6F4]'
                    : 'border-[var(--up-line)] bg-[var(--up-surface)]'
                )}
              >
                <Figure className={cn('text-[40px]', plan && 'text-[var(--up-highlight)]')}>{shown}</Figure>
                <h3 className="text-[19px] font-medium leading-tight">{t(`items.${id}.title`)}</h3>
                <p className={cn('text-[15px] leading-relaxed', plan ? 'text-[#CCE2E1]' : 'text-[var(--up-ink-soft)]')}>
                  {t(`items.${id}.body`, quartiles)}
                </p>
              </li>
            );
          })}
        </ul>

        <Method>{t('method')}</Method>
      </div>
    </section>
  );
}
