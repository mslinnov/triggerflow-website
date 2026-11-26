'use client';

import { useTranslations } from 'next-intl';
import { trackMetaEvent } from '@/components/analytics/MetaPixel';
import { LEMCAL_DEMO_URL_CAMPAGNES } from '@/data/upsell-links';
import { darkButton, wrap } from './primitives';

/**
 * Pont vers le rendez-vous, pour le visiteur qui veut parler de ses propres
 * envois sans attendre le PDF. Clic remonté à Meta sous un nom distinct.
 */
export function CampagnesDemoCta() {
  const t = useTranslations('lpCampagnes.demo');

  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className={wrap}>
        <div className="grid items-center gap-6 rounded-3xl bg-[var(--up-accent-wash)] px-6 py-8 lg:grid-cols-[1fr_auto] lg:px-12 lg:py-10">
          <div>
            <h2 className="text-2xl font-medium leading-tight tracking-[-0.02em]">{t('title')}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--up-ink-soft)]">{t('body')}</p>
          </div>
          <a
            href={LEMCAL_DEMO_URL_CAMPAGNES}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackMetaEvent('ViewContent', { content_name: 'lp-campagnes-demo-bridge' })}
            className={darkButton}
          >
            {t('cta')}
          </a>
        </div>
      </div>
    </section>
  );
}
