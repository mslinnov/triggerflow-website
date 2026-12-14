import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { CAMPAGNES_FIGURES, formatEuros } from '@/data/campagnes';
import { Figure, Heading2, Lead, sectionY, wrap } from './primitives';

/** Les six objectifs du guide, dans son ordre ; trois portent leur chiffre en marge. */
const STEPS = [
  { key: 'creux', figure: CAMPAGNES_FIGURES.january },
  { key: 'fetes', figure: CAMPAGNES_FIGURES.valentines },
  { key: 'fidelite' },
  { key: 'ota' },
  { key: 'sejour', figure: CAMPAGNES_FIGURES.preArrival },
  { key: 'mesure' },
] as const;

/** Le plan par objectif, une vraie page du guide à côté (partie 3). */
export function CampagnesPlan() {
  const t = useTranslations('lpCampagnes.plan');
  const locale = useLocale();

  return (
    <section className={`${sectionY} bg-[var(--cp-paper)]`}>
      <div className={wrap}>
        <Heading2 lead={t('titleLead')} accent={t('titleAccent')} />
        <Lead>{t('lead')}</Lead>

        <div className="mt-10 grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:items-start lg:gap-[72px]">
          <Image
            src="/images/livres-blancs/campagnes/page-temps-forts.webp"
            alt={t('pageAlt')}
            width={640}
            height={906}
            sizes="(min-width: 1024px) 380px, 240px"
            className="w-[240px] rounded-md border border-[var(--up-line)] shadow-[0_8px_40px_rgba(0,43,40,0.10)] lg:w-full"
          />
          <ol>
            {STEPS.map((step, i) => (
              <li
                key={step.key}
                className="grid grid-cols-[36px_1fr] items-baseline gap-4 border-t border-[var(--up-line-strong)] py-[22px] sm:grid-cols-[48px_1fr_auto]"
              >
                <span className="font-[family-name:var(--font-geist-mono)] text-lg font-semibold text-[var(--up-accent-text)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-xl font-medium leading-snug">{t(`steps.${step.key}.title`)}</h3>
                  <p className="mt-1 text-[15px] text-[var(--up-ink-soft)]">{t(`steps.${step.key}.text`)}</p>
                </div>
                {'figure' in step && (
                  <div className="col-start-2 sm:col-start-3 sm:text-right">
                    <Figure className="text-[26px]">{formatEuros(step.figure, locale)}</Figure>
                    <p className="mt-1 max-w-[150px] text-xs text-[var(--up-ink-muted)]">{t(`steps.${step.key}.note`)}</p>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
