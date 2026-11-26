'use client';

import { Check } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { trackMetaEvent } from '@/components/analytics/MetaPixel';
import { CAMPAGNES_BENCHMARK, formatEuros } from '@/data/campagnes';
import { LEMCAL_DEMO_URL_CAMPAGNES } from '@/data/upsell-links';
import { CampagnesLeadForm } from './CampagnesLeadForm';
import { Badge, Figure, Lead, quietLink, sectionY, wrap } from './primitives';

const REASSURE = ['free', 'pages', 'time'] as const;

/**
 * Hero : la promesse et la capture dès le premier écran, la couverture du guide
 * et le repère de 565 € à côté. Aucune animation d'entrée : le premier écran
 * doit être lisible avant le chargement du script.
 */
export function CampagnesHero() {
  const t = useTranslations('lpCampagnes.hero');
  const locale = useLocale();

  return (
    <section className={sectionY}>
      <div className={`${wrap} grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16`}>
        <div>
          <Badge>{t('badge')}</Badge>
          <h1 className="text-balance text-[40px] font-medium leading-[1.06] tracking-[-0.03em] lg:text-[66px]">
            {t('titleLead')} <span className="text-[var(--up-accent-text)]">{t('titleAccent')}</span>
          </h1>
          <Lead className="mb-7 mt-5">{t.rich('lead', { strong: (chunks) => <strong>{chunks}</strong> })}</Lead>

          <CampagnesLeadForm idPrefix="hero" layout="inline" />

          <ul className="mt-3.5 flex flex-wrap gap-x-[18px] gap-y-1 text-[13px] text-[var(--up-ink-muted)]">
            {REASSURE.map((key) => (
              <li key={key} className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[var(--up-accent-text)]" strokeWidth={2.6} aria-hidden />
                {t(`reassure.${key}`)}
              </li>
            ))}
          </ul>

          <p className="mt-5 text-[15px] text-[var(--up-ink-soft)]">
            {t('alt')}{' '}
            <a
              href={LEMCAL_DEMO_URL_CAMPAGNES}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackMetaEvent('ViewContent', { content_name: 'lp-campagnes-hero-demo' })}
              className={quietLink}
            >
              {t('altCta')}
            </a>
          </p>
        </div>

        {/* Couverture dessinée en CSS : le PDF n'existe pas encore en image. */}
        <div className="relative flex flex-col items-center sm:min-h-[440px] sm:flex-row sm:justify-center">
          <div
            aria-hidden
            className={
              'flex h-[330px] w-[240px] -rotate-3 flex-col rounded-[6px_14px_14px_6px] px-7 py-[34px] text-[#EEF6F4] sm:h-[410px] sm:w-[300px] ' +
              'bg-[linear-gradient(160deg,var(--cp-night-2),var(--cp-night)_70%)] ' +
              'shadow-[24px_30px_60px_-28px_rgba(0,43,40,0.55),inset_6px_0_0_rgba(255,255,255,0.06)]'
            }
          >
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#86C5B9]">{t('coverKicker')}</span>
            <span className="mt-[18px] text-[24px] font-medium leading-[1.08] tracking-[-0.02em] sm:text-[30px]">
              {t('coverTitleLead')} <span className="text-[var(--up-highlight)]">{t('coverTitleAccent')}</span>{' '}
              {t('coverTitleTail')}
            </span>
            <span className="mt-auto border-t border-white/15 pt-3 text-xs text-[#CCE2E1]/80">{t('coverFoot')}</span>
          </div>

          <div className="relative -mt-10 w-full rounded-2xl border border-[var(--up-line)] bg-[var(--up-surface)] px-5 py-[18px] shadow-[0_20px_44px_-22px_rgba(0,43,40,0.35)] sm:absolute sm:bottom-2.5 sm:right-0 sm:mt-0 sm:w-[250px]">
            <Figure className="text-[52px]">{formatEuros(CAMPAGNES_BENCHMARK.median, locale)}</Figure>
            <p className="mt-1.5 text-[13px] text-[var(--up-ink-soft)]">{t('proof')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
