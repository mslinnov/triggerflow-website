import { useTranslations } from 'next-intl';
import { CampagnesLeadForm } from './CampagnesLeadForm';
import { wrap } from './primitives';

/** Capture finale sur panneau nuit, sans lien concurrent : le rendez-vous est en pied de page. */
export function CampagnesFinalCta() {
  const t = useTranslations('lpCampagnes.final');

  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className={wrap}>
        <div className="grid gap-8 rounded-[28px] bg-[radial-gradient(circle_at_20%_0%,var(--cp-night-2),var(--cp-night)_60%,#00201E)] px-6 py-10 text-[#EEF6F4] lg:grid-cols-2 lg:items-center lg:gap-14 lg:rounded-[40px] lg:p-16">
          <div>
            <h2 className="text-balance text-[30px] font-medium leading-[1.1] tracking-[-0.03em] lg:text-[46px] lg:leading-[1.06]">
              {t('titleLead')} <span className="text-[#4FC2B8]">{t('titleAccent')}</span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#CCE2E1]">{t('lead')}</p>
          </div>
          <div className="rounded-2xl bg-[var(--up-surface)] p-7 text-[var(--up-ink)]" data-capture>
            <CampagnesLeadForm idPrefix="final" layout="stacked" />
            <p className="mt-2 text-[13px] text-[var(--up-ink-muted)]">{t('small')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
