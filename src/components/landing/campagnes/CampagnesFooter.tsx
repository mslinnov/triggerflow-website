import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { LEMCAL_DEMO_URL_CAMPAGNES } from '@/data/upsell-links';
import { quietLink } from './primitives';

/**
 * Pied de page : obligations légales et, seul lien commercial de la page, le
 * rendez-vous de trente minutes (maquette v2 : pas de lien concurrent du formulaire).
 * Le rembourrage bas laisse la place à la barre collante sur téléphone.
 */
export function CampagnesFooter({ locale }: { locale: string }) {
  const t = useTranslations('lpCampagnes.footer');

  const links = [
    { href: `/${locale}/mentions-legales`, label: t('legal') },
    { href: `/${locale}/politique-confidentialite`, label: t('privacy') },
    { href: `/${locale}/cgv`, label: t('terms') },
  ];

  return (
    <footer className="border-t border-[var(--up-line)] bg-[var(--up-bg-sunken)] py-10 pb-24 lg:pb-10">
      <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-5 px-4 text-sm text-[var(--up-ink-muted)] md:flex-row md:justify-between lg:px-8">
        <p>{t('copyright', { year: String(new Date().getFullYear()) })}</p>
        <p>
          {t('talk')}{' '}
          <a href={LEMCAL_DEMO_URL_CAMPAGNES} target="_blank" rel="noopener noreferrer" className={quietLink}>
            {t('talkLink')}
          </a>
        </p>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center transition-colors hover:text-[var(--up-accent-text)]">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
