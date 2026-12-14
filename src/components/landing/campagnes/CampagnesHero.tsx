import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { CAMPAGNES_FIGURES, formatEuros } from '@/data/campagnes';
import { CampagnesLeadForm } from './CampagnesLeadForm';
import { Figure, Lead, sectionY, wrap } from './primitives';

/**
 * Héros : la promesse et le formulaire dès le premier écran, la vraie couverture
 * du guide à côté. Le repère de 565 € est une carte sur ordinateur et une ligne
 * entre le texte et le champ sur téléphone (maquette v2). L'ancre #guide, cible
 * de tous les boutons de la page, est posée sur ce formulaire.
 */
export function CampagnesHero() {
  const t = useTranslations('lpCampagnes.hero');
  const median = formatEuros(CAMPAGNES_FIGURES.median, useLocale());

  return (
    <section className={sectionY}>
      <div className={`${wrap} grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16`}>
        <div>
          <h1 className="text-balance text-[40px] font-medium leading-[1.06] tracking-[-0.03em] lg:text-[66px]">
            {t('titleLead')} <span className="text-[var(--up-accent-text)]">{t('titleAccent')}</span>
          </h1>
          <Lead className="mt-5">{t('lead')}</Lead>
          <p className="mt-5 text-[17px] text-[var(--up-ink)] [&_strong]:font-semibold [&_strong]:text-[var(--cp-figure)]">
            {t.rich('record', { strong: (chunks) => <strong>{chunks}</strong> })}
          </p>

          <p className="mt-2 text-[15px] text-[var(--up-ink-soft)] lg:hidden">
            <span className="font-[family-name:var(--font-geist-mono)] font-semibold text-[var(--cp-figure)] [font-variant-numeric:tabular-nums]">
              {median}
            </span>{' '}
            {t('proof')}
          </p>

          <div id="guide" className="mt-7 scroll-mt-24" data-capture>
            <CampagnesLeadForm idPrefix="hero" layout="inline" />
          </div>
          <p className="mt-2 text-[13px] text-[var(--up-ink-muted)]">{t('small')}</p>
        </div>

        <div className="relative flex justify-center lg:min-h-[500px] lg:items-center">
          <Image
            src="/images/livres-blancs/campagnes/couverture.webp"
            alt={t('coverAlt')}
            width={640}
            height={906}
            priority
            sizes="(min-width: 1024px) 340px, 220px"
            className="w-[220px] -rotate-2 rounded-[4px] shadow-[24px_30px_60px_-28px_rgba(0,43,40,0.55)] lg:w-[340px]"
          />
          <div className="absolute bottom-[110px] left-[calc(50%+20px)] hidden w-[240px] rounded-2xl border border-[var(--up-line)] bg-[var(--up-surface)] px-5 py-[18px] shadow-[0_20px_44px_-22px_rgba(0,43,40,0.35)] lg:block">
            <Figure className="text-[44px]">{median}</Figure>
            <p className="mt-1.5 text-[13px] text-[var(--up-ink-soft)]">{t('proof')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
