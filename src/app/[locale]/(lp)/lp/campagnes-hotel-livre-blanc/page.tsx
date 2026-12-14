import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { CampagnesLandingPage } from '@/components/landing/campagnes';
import { routing } from '@/i18n/routing';
import { pageAlternates } from '@/lib/seo';

/**
 * Landing du guide des campagnes. L'offre de conversion est le téléchargement du
 * livre blanc ; le rendez-vous reste en second (lien du hero et pont).
 */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: pageAlternates(locale, '/lp/campagnes-hotel-livre-blanc') };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <CampagnesLandingPage locale={locale} />;
}
