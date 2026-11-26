import { useLocale, useTranslations } from 'next-intl';
import { CAMPAGNES_BENCHMARK, CAMPAGNES_MONTHS, formatEuros } from '@/data/campagnes';
import { cn } from '@/lib/utils';
import { Heading2, Lead, wrap } from './primitives';

const TOC = ['benchmark', 'holidays', 'what', 'when', 'preArrival', 'revenue', 'method', 'plan'] as const;
const BOXES = ['which', 'whenBox', 'who', 'offer'] as const;

const page =
  'flex aspect-[3/4] flex-col gap-1.5 overflow-hidden rounded-lg border border-[var(--up-line)] bg-[var(--up-surface)] p-3 text-[10px] ' +
  'text-[var(--up-ink-muted)] shadow-[0_14px_30px_-20px_rgba(0,43,40,0.35)]';
const pageFigure = 'font-[family-name:var(--font-plex-condensed)] text-[22px] font-semibold text-[var(--cp-figure)]';
const line = 'h-[5px] rounded-[3px] bg-[var(--up-line)]';

/** Ce qu'il y a dans le guide : trois vignettes de pages et les huit parties. */
export function CampagnesInside() {
  const t = useTranslations('lpCampagnes.inside');
  const locale = useLocale();

  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className={`${wrap} grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-[72px]`}>
        <div>
          <Heading2 lead={t('titleLead')} accent={t('titleAccent')} />
          <Lead className="mb-7 mt-5">{t('lead')}</Lead>

          <div aria-hidden className="grid grid-cols-3 gap-3">
            <div className={cn(page, 'border-transparent bg-[linear-gradient(160deg,var(--cp-night-2),var(--cp-night))] text-[#86C5B9]')}>
              <span className="uppercase">{t('pages.cover')}</span>
              <span className={cn(pageFigure, 'text-[var(--up-highlight)]')}>{formatEuros(CAMPAGNES_BENCHMARK.median, locale)}</span>
              <span className={cn(line, 'w-3/5 bg-white/20')} />
              <span className={cn(line, 'bg-white/20')} />
            </div>
            <div className={page}>
              <span>{t('pages.when')}</span>
              <span className={pageFigure}>{formatEuros(CAMPAGNES_MONTHS[0].median ?? 0, locale)}</span>
              <span className={line} />
              <span className={cn(line, 'w-3/5')} />
              <span className={line} />
              <span className={cn(line, 'w-3/5')} />
            </div>
            <div className={page}>
              <span>{t('pages.plan')}</span>
              {BOXES.map((box) => (
                <span key={box} className="flex h-3 items-center gap-1 rounded border border-[var(--up-line)] pl-[3px]">
                  <span className="h-[7px] w-[7px] shrink-0 rounded-sm border border-[var(--up-accent)]" />
                  <span className="truncate">{t(`pages.${box}`)}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <ol>
          {TOC.map((key, index) => (
            <li key={key} className="grid grid-cols-[40px_1fr] gap-x-3 gap-y-1 border-t border-[var(--up-line)] py-4">
              <span aria-hidden className="row-span-2 font-medium text-[var(--up-accent-text)]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-[17px] font-medium">{t(`toc.${key}.title`)}</span>
              <span className="text-sm text-[var(--up-ink-soft)]">{t(`toc.${key}.body`)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
