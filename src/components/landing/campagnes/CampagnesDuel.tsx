import { useLocale, useTranslations } from 'next-intl';
import { CAMPAGNES_DUEL, formatEuros } from '@/data/campagnes';
import { cn } from '@/lib/utils';
import { Figure, Heading2, Lead, Method, sectionY, wrap } from './primitives';

const SIDES = ['holidays', 'others'] as const;

/**
 * La preuve la plus parlante, en une image : sur 10 000 clients contactés,
 * combien réservent après une campagne de fêtes et après une autre campagne.
 * Un point par réservation.
 */
export function CampagnesDuel() {
  const t = useTranslations('lpCampagnes.duel');
  const locale = useLocale();

  return (
    <section className={sectionY}>
      <div className={wrap}>
        <Heading2 lead={t('titleLead')} accent={t('titleAccent')} />
        <Lead className="mt-5">{t('lead')}</Lead>

        <div className="mt-9 grid gap-4 min-[900px]:grid-cols-2">
          {SIDES.map((side) => {
            const data = CAMPAGNES_DUEL[side];
            const win = side === 'holidays';
            return (
              <div
                key={side}
                className={cn(
                  'rounded-2xl border p-[26px]',
                  win
                    ? 'border-[var(--up-accent)] bg-[var(--up-accent-wash)] shadow-[0_0_0_1px_var(--up-accent)]'
                    : 'border-[var(--up-line)]'
                )}
              >
                <h3 className="mb-3.5 text-[17px] font-medium">{t(`${side}.title`)}</h3>
                <Figure className="text-[56px]">{data.bookingsPer10k}</Figure>
                <p className="mt-1.5 text-sm text-[var(--up-ink-soft)]">
                  {t(`${side}.sub`, { q1: formatEuros(data.q1, locale) })}
                </p>
                <div aria-hidden className="mt-5 flex max-w-[260px] flex-wrap gap-[5px]">
                  {Array.from({ length: data.bookingsPer10k }, (_, i) => (
                    <i
                      key={i}
                      className={cn('h-3.5 w-3.5 rounded-full', win ? 'bg-[var(--up-accent)]' : 'bg-[var(--up-ink-muted)]/50')}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <Method>
          {t('method', {
            holidaysAll: CAMPAGNES_DUEL.holidays.allHotels,
            othersAll: CAMPAGNES_DUEL.others.allHotels,
            holidaysHotels: CAMPAGNES_DUEL.holidays.hotels,
            othersHotels: CAMPAGNES_DUEL.others.hotels,
          })}
        </Method>
      </div>
    </section>
  );
}
