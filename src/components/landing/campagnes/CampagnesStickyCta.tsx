import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { primaryButton } from './primitives';

/**
 * Barre de rattrapage sur téléphone et tablette : le formulaire reste à un
 * toucher. Le rembourrage bas suit l'encoche des iPhone récents.
 */
export function CampagnesStickyCta() {
  const t = useTranslations('lpCampagnes.sticky');

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[var(--up-line)] bg-[var(--up-surface)]/95 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-sm font-medium backdrop-blur-md lg:hidden">
      <span>{t('label')}</span>
      <a href="#guide" className={cn(primaryButton, 'px-[18px] py-2.5')}>
        {t('cta')}
      </a>
    </div>
  );
}
