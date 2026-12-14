import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { wrap } from './primitives';

/**
 * En-tête réduit à un logo et un bouton vers le formulaire : trafic payant,
 * aucune navigation secondaire. Le rendez-vous vit dans le pied de page.
 */
export function CampagnesHeader() {
  const t = useTranslations('lpCampagnes.header');

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--up-line)] bg-[var(--up-bg)]/90 backdrop-blur-md">
      <div className={`${wrap} flex h-16 items-center justify-between gap-4`}>
        <Image src="/images/logo.webp" alt="TriggerFlow" width={150} height={32} priority className="h-7 w-auto dark:hidden" />
        <Image src="/images/logo-white.webp" alt="TriggerFlow" width={150} height={32} className="hidden h-7 w-auto dark:block" />
        <a
          href="#guide"
          className="inline-flex min-h-11 items-center rounded-full border border-[var(--up-line-strong)] px-5 text-[15px] font-medium text-[var(--up-accent-text)] transition-colors hover:border-[var(--up-accent)]"
        >
          {t('guide')}
        </a>
      </div>
    </header>
  );
}
