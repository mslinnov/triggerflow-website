import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { Heading2, sectionY, wrap } from './primitives';

const PAGES = [
  { key: 'rapporte', src: 'page-ce-que-rapporte' },
  { key: 'calendrier', src: 'page-calendrier-2027' },
  { key: 'clients', src: 'page-anciens-clients' },
] as const;

const TOC = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'] as const;

/** Ce que contient le guide : trois vraies pages du PDF et le sommaire en neuf lignes. */
export function CampagnesInside() {
  const t = useTranslations('lpCampagnes.inside');

  return (
    <section className={`${sectionY} bg-[var(--up-bg-sunken)]`}>
      <div className={wrap}>
        <Heading2 lead={t('titleLead')} accent={t('titleAccent')} />

        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-[72px]">
          <div className="grid grid-cols-3 items-end gap-3">
            {PAGES.map(({ key, src }, i) => (
              <Image
                key={key}
                src={`/images/livres-blancs/campagnes/${src}.webp`}
                alt={t(`pages.${key}`)}
                width={640}
                height={906}
                sizes="(min-width: 1024px) 190px, 30vw"
                className={cn(
                  'w-full rounded-md border border-[var(--up-line)] shadow-[0_8px_40px_rgba(0,43,40,0.10)]',
                  i === 1 && '-translate-y-[18px]'
                )}
              />
            ))}
          </div>

          <ol className="sm:columns-2 sm:gap-8">
            {TOC.map((key, i) => (
              <li key={key} className="flex gap-3 break-inside-avoid border-t border-[var(--up-line-strong)] py-3 text-[15px]">
                <span className="font-[family-name:var(--font-geist-mono)] font-semibold text-[var(--up-accent-text)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {t(`toc.${key}`)}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
