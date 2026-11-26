'use client';

import { useTranslations } from 'next-intl';
import { CampagnesLeadForm } from './CampagnesLeadForm';
import { wrap } from './primitives';

const BENEFITS = ['benchmark', 'timing', 'preArrival', 'plan'] as const;

/**
 * Capture finale sur panneau nuit : les bénéfices à gauche, le formulaire à
 * droite. L'ancre #guide, cible de tous les boutons de la page, est posée sur le
 * formulaire et non sur la section : le clic atterrit sur le champ à remplir.
 */
export function CampagnesFinalCta() {
  const t = useTranslations('lpCampagnes.final');

  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className={wrap}>
        <div className="rounded-[28px] bg-[radial-gradient(circle_at_20%_0%,var(--cp-night-2),var(--cp-night)_60%,#00201E)] px-6 py-10 text-[#EEF6F4] lg:rounded-[40px] lg:p-16">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
            <div>
              <h2 className="text-balance text-[30px] font-medium leading-[1.1] tracking-[-0.03em] lg:text-[46px] lg:leading-[1.06]">
                {t('titleLead')} <span className="text-[#86C5B9]">{t('titleAccent')}</span>
              </h2>
              <ul className="mt-[22px]">
                {BENEFITS.map((key) => (
                  <li
                    key={key}
                    className="relative border-t border-white/15 py-3 pl-[30px] text-base text-[#CCE2E1] [&_strong]:font-medium [&_strong]:text-white"
                  >
                    <span aria-hidden className="absolute left-1 font-semibold text-[var(--up-highlight)]">
                      ✓
                    </span>
                    {t.rich(`benefits.${key}`, { strong: (chunks) => <strong>{chunks}</strong> })}
                  </li>
                ))}
              </ul>
            </div>

            <div id="guide" className="scroll-mt-24 rounded-2xl bg-[var(--up-surface)] p-7 text-[var(--up-ink)]">
              <h3 className="mb-1 text-[21px] font-medium">{t('formTitle')}</h3>
              <p className="mb-4 text-sm text-[var(--up-ink-soft)]">{t('formHint')}</p>
              <CampagnesLeadForm idPrefix="final" layout="stacked" />
              <p className="mt-3 text-[13px] text-[var(--up-ink-muted)]">{t('small')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
