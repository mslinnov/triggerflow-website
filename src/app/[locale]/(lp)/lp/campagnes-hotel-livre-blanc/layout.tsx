import type { Metadata } from 'next';
import { IBM_Plex_Sans_Condensed } from 'next/font/google';
import { getTranslations } from 'next-intl/server';
import { LpMessagesProvider } from '@/components/landing/LpMessagesProvider';

/**
 * Landing du livre blanc n°4 (ce que rapporte une campagne).
 *
 * Mêmes règles que les landings jumelles (`clients-ota-hotel-livre-blanc`) :
 * page exclue de l'index, Open Graph déclaré en entier (Next remplace le bloc du
 * parent, il ne le fusionne pas). Titre et description suivent la langue : la
 * page existe en FR et en EN, le guide est en français.
 */

/**
 * Chiffres en IBM Plex Sans Condensed, comme sur la maquette validée le
 * 26/11/2026. Chargée ici seulement : une seule graisse, aucune autre page ne la
 * télécharge.
 */
const condensed = IBM_Plex_Sans_Condensed({
  subsets: ['latin'],
  weight: '600',
  variable: '--font-plex-condensed',
  display: 'swap',
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'lpCampagnes.meta' });
  const title = t('title');
  const description = t('description');

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      siteName: 'TriggerFlow',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: t('ogAlt') }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.jpg'] },
    robots: { index: false, follow: false },
  };
}

/** Fournisseur de traductions posé ici et non dans le layout du groupe `(lp)`. */
export default async function CampagnesWhitepaperLpLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <LpMessagesProvider locale={locale} namespace="lpCampagnes">
      <div className={condensed.variable}>{children}</div>
    </LpMessagesProvider>
  );
}
