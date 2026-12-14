import { useLocale, useTranslations } from 'next-intl';
import { formatEuros } from '@/data/campagnes';
import { LIVRES_BLANCS } from '@/data/livres-blancs';
import { Link } from '@/i18n/navigation';

/**
 * Les livres blancs TriggerFlow, le plus récent en tête. Chaque carte mène à la
 * page de capture du guide : l'adresse s'y laisse, le PDF s'y télécharge.
 * Remplace la grille de guides fictifs et le faux formulaire de newsletter
 * (décision du 26/11/2026, chantier du livre blanc n°4).
 */
export default function GuidesContent() {
  const t = useTranslations('guides');
  const locale = useLocale();

  return (
    <main className="min-h-screen bg-white text-ink">
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="mb-5 inline-block rounded-full bg-mint/40 px-3 py-1.5 text-[13px] font-medium text-accent">
            {t('badge')}
          </span>
          <h1 className="text-balance text-[30px] font-medium leading-[1.1] tracking-[-0.03em] lg:text-[46px] lg:leading-[1.06]">
            {t('titleLead')} <span className="text-accent">{t('titleAccent')}</span>
          </h1>
          <p className="mt-5 max-w-[600px] text-lg leading-relaxed text-ink-2">{t('lead')}</p>

          <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {LIVRES_BLANCS.map(({ id, path, figure, isNew }) => (
              <li key={id} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-6">
                <span className="text-xs font-medium text-accent">
                  {t(`items.${id}.tag`)}
                  {isNew && (
                    <span className="ml-1.5 rounded-full bg-peach px-2 py-0.5 text-[11px] font-semibold text-ink">
                      {t('new')}
                    </span>
                  )}
                </span>
                {figure && (
                  <span className="font-[family-name:var(--font-geist-mono)] text-[30px] font-semibold leading-none tracking-[-0.02em] text-peach-dark">
                    {figure.kind === 'euros' ? formatEuros(figure.value, locale) : t(`items.${id}.figure`)}
                  </span>
                )}
                <h2 className="text-lg font-medium leading-tight">{t(`items.${id}.title`)}</h2>
                <p className="flex-1 text-sm leading-relaxed text-ink-2">{t(`items.${id}.description`)}</p>
                <Link
                  href={path}
                  className="text-[15px] underline decoration-ink/30 underline-offset-[6px] transition-colors hover:decoration-accent"
                >
                  {t('cta')}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
