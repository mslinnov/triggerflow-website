import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LpMessagesProvider } from '@/components/landing/LpMessagesProvider';

/**
 * Page de capture du guide « Remplir l'hôtel toute l'année » (livre blanc n°4).
 *
 * Mêmes règles que les landings jumelles (`clients-ota-hotel-livre-blanc`) :
 * page exclue de l'index, Open Graph déclaré en entier (Next remplace le bloc du
 * parent, il ne le fusionne pas). Titre et description suivent la langue : la
 * page existe en FR et en EN, le guide est en français.
 */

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
      {children}
    </LpMessagesProvider>
  );
}
