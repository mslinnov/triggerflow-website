import { useLocale, useTranslations } from 'next-intl';
import { CAMPAGNES_MONTHS, formatEuros } from '@/data/campagnes';
import { cn } from '@/lib/utils';
import { Badge, Heading2, Lead, primaryButton, sectionY, wrap } from './primitives';

const peak = Math.max(...CAMPAGNES_MONTHS.map((m) => m.median ?? 0));
const january = CAMPAGNES_MONTHS[0];

/** Nom du mois à la locale de la page (`month` de 1 à 12), en milieu de mois pour éviter tout décalage de fuseau. */
function monthName(month: number, locale: string, style: 'narrow' | 'short' | 'long') {
  return new Intl.DateTimeFormat(locale, { month: style, timeZone: 'UTC' }).format(Date.UTC(2026, month - 1, 15));
}

/**
 * Extrait du guide : le calendrier mois par mois. Seul janvier est chiffré ; les
 * onze autres mois restent sous un voile, leur détail est dans le guide. Février,
 * masqué dans l'étude (moins de 5 hôtels), est hachuré et jamais dessiné à 0.
 */
export function CampagnesExcerpt() {
  const t = useTranslations('lpCampagnes.excerpt');
  const locale = useLocale();
  const januaryLong = monthName(1, locale, 'long');

  return (
    <section className={cn(sectionY, 'bg-[var(--cp-paper)]')}>
      <div className={`${wrap} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16`}>
        <div>
          <Badge className="bg-[var(--up-surface)]">{t('badge')}</Badge>
          <Heading2 lead={t('titleLead')} accent={t('titleAccent')} />
          <Lead className="mb-7 mt-5">{t('lead')}</Lead>
          <a href="#guide" className={primaryButton}>
            {t('cta')}
          </a>
        </div>

        <figure
          role="img"
          aria-label={`${t('chartTitle')}. ${t('chartLabel', {
            amount: formatEuros(january.median ?? 0, locale),
            month: januaryLong,
            hotels: january.hotels ?? 0,
          })}`}
          className="relative overflow-hidden rounded-2xl border border-[var(--cp-paper-line)] bg-[var(--up-surface)] px-5 pb-[18px] pt-6"
        >
          <p aria-hidden className="mb-[18px] text-[15px] font-medium">
            {t('chartTitle')}
          </p>
          {/* Barres, infobulle et voile dans le même repère : le titre peut passer sur deux lignes sans les chevaucher. */}
          <div aria-hidden className="relative">
            <div className="grid h-[200px] grid-cols-12 items-end gap-1.5">
              {CAMPAGNES_MONTHS.map(({ month, median }) => (
                <div
                  key={month}
                  className={cn(
                    'rounded-[6px_6px_2px_2px]',
                    median === null
                      ? 'h-full bg-[repeating-linear-gradient(45deg,var(--cp-paper-line)_0_4px,transparent_4px_8px)]'
                      : month === 1
                        ? 'bg-[var(--up-accent)]'
                        : 'bg-[var(--cp-bar)]'
                  )}
                  // Hauteur proportionnelle à la médiane du mois : donnée, pas décor.
                  style={median === null ? undefined : { height: `${Math.round((median / peak) * 100)}%` }}
                />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-12 gap-1.5 text-center text-[11px] text-[var(--up-ink-muted)]">
              {CAMPAGNES_MONTHS.map(({ month }) => (
                <span key={month}>
                  <span className="sm:hidden">{monthName(month, locale, 'narrow')}</span>
                  <span className="hidden sm:inline">{monthName(month, locale, 'short')}</span>
                </span>
              ))}
            </div>

            <div className="absolute bottom-6 left-[12%] right-0 top-0 bg-[linear-gradient(90deg,transparent,var(--up-surface)_30%)] opacity-[0.82]" />
            <div className="absolute bottom-6 left-[12%] right-0 top-0 flex items-center justify-end pr-2 sm:pr-5">
              <span className="rounded-full border border-[var(--cp-paper-line)] bg-[var(--up-surface)] px-3.5 py-2 text-[13px] font-medium">
                {t('veil')}
              </span>
            </div>
            <div className="absolute left-0 top-2 z-10 rounded-[10px] bg-[var(--cp-night)] px-3 py-2 text-[13px] text-white">
              <b className="mr-1.5 font-[family-name:var(--font-plex-condensed)] text-xl font-semibold text-[var(--up-highlight)]">
                {formatEuros(january.median ?? 0, locale)}
              </b>
              {t('tip', { month: januaryLong, hotels: january.hotels ?? 0 })}
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
