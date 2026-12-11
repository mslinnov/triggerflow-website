import { Metadata } from 'next';
import { brand } from '@/data/brand';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HomeRecit, HomeProof, HomeResults, HomeProduct, HomeReliability, HomeSecurity, HomePricing, HomeGuestView, HomeAI, HomeTeam } from '@/components/home';
import { Container, CtaBand, FaqList, Section, SectionHeader } from '@/components/ds';
import { HOME_FAQ_KEYS } from '@/data/home-faq';
import { HomePageJsonLd } from '@/components/seo';
import { getDisplayPlans, getPricingPhase } from '@/data/pricing';
import { clientLogos, homeClients } from '@/data/clients';
import { stat } from '@/data/company-stats';
import type { TextesImmersion } from '@/components/landing/crm-hotelier/Immersion';
import type { Logo } from '@/components/landing/crm-hotelier/Logos';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

const baseUrl = 'https://www.trigger-flow.com';

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;

  const titles: Record<string, string> = {
    fr: 'TriggerFlow | CRM hôtelier & automatisation relation client',
    en: 'TriggerFlow | Hotel CRM & Guest Relationship Automation',
  };

  const descriptions: Record<string, string> = {
    fr: `CRM hôtelier avec marketing automation et workflows : emails, SMS, WhatsApp automatisés, programme fidélité et avis Google. Compatible avec ${brand.pmsCompatibles.fr} PMS. Hébergé en France.`,
    en: `Hotel CRM with marketing automation and workflows: automated emails, SMS, WhatsApp, loyalty program and Google reviews. Compatible with ${brand.pmsCompatibles.en} PMS. Hosted in France.`,
  };

  return {
    // Le titre contient déjà la marque → `absolute` pour éviter le doublon « … | TriggerFlow | TriggerFlow ».
    title: { absolute: titles[locale] ?? titles.fr },
    description: descriptions[locale] ?? descriptions.fr,
    openGraph: {
      title: titles[locale] ?? titles.fr,
      description: descriptions[locale] ?? descriptions.fr,
    },
    alternates: {
      canonical: `${baseUrl}/${locale}`,
      languages: {
        fr: `${baseUrl}/fr`,
        en: `${baseUrl}/en`,
        'x-default': `${baseUrl}/fr`,
      },
    },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home2.cta' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const faq = await getTranslations({ locale, namespace: 'faq' });
  // Intro animée : le récit de la page d'atterrissage CRM hôtelier, avec le titre et les boutons de l'accueil.
  const lp = await getTranslations({ locale, namespace: 'lpCrmHotelier' });
  const lang = locale === 'en' ? 'en' : 'fr';
  const intro = await getTranslations({ locale, namespace: 'home2' });
  const heroLp = lp.raw('hero') as TextesImmersion['hero'];
  const recit: TextesImmersion = {
    // La promesse de l'accueil (« qui s'adapte à votre hôtel »), le récit de la page d'atterrissage.
    hero: {
      ...heroLp,
      line1: intro('intro.line1'),
      line2: intro('intro.line2'),
      line3: intro('intro.line3'),
      line4: intro('intro.line4'),
      sub: intro('hero.subtitle'),
      demo: nav('startFree'),
      callback: nav('seeProduct'),
      demoHref: brand.demoPage,
      callbackHref: '#produit',
      milieuSansSecondaire: true,
    },
    story: lp.raw('story') as TextesImmersion['story'],
  };
  const chiffres = { pms: brand.pmsCompatibles[lang], whatsapp: stat('whatsappRead', lang), upsell: stat('upsellHotelMonthly', lang), paid: stat('paidWithin2h', lang) };
  const logos: Logo[] = homeClients
    .flatMap((name) => {
      const logo = clientLogos[name];
      return logo ? [{ alt: name, ...logo }] : [];
    })
    .slice(0, 8);
  const faqItems = HOME_FAQ_KEYS.map((key) => ({ question: faq(`items.${key}.question`), answer: faq(`items.${key}.answer`) }));

  return (
    <>
      <HomePageJsonLd locale={locale} />
      <HomeRecit textes={recit} chiffres={chiffres} logos={logos}>
      <HomeProof />
      <HomeProduct />
      <HomeGuestView />
      <HomeReliability />
      <HomeAI />
      <HomeResults />
      <HomeTeam />
      <HomeSecurity />
      <HomePricing plans={getDisplayPlans(getPricingPhase())} />
      <Section tone="white">
        <Container narrow>
          <SectionHeader title={faq('title')} align="left" />
          <div className="mt-10">
            <FaqList items={faqItems} />
          </div>
        </Container>
      </Section>
      <CtaBand
        title={t('title')}
        text={t('text')}
        primary={{ label: nav('startFree'), href: brand.demoPage }}
        secondary={{ label: nav('seeProduct'), href: '#produit' }}
      />
      </HomeRecit>
    </>
  );
}
