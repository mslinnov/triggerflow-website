import { useTranslations } from 'next-intl';
import { ShieldCheck } from 'lucide-react';
import { DsButton } from '@/components/ds';
import { cn } from '@/lib/utils';

interface AiPrinciplesProps {
  onDark?: boolean;
  /** Colonne étroite : liste et lien l'un sous l'autre. */
  stacked?: boolean;
  /** Sans la ligne des fournisseurs (dernier engagement), pour tenir sur une ligne. */
  short?: boolean;
  className?: string;
}

/** Bande « engagements IA » (textes repris de /plateforme/ia), avec le lien vers la page détaillée. */
export function AiPrinciples({ onDark, stacked, short, className }: AiPrinciplesProps) {
  const t = useTranslations('home2.ai');
  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-xl border px-5 py-4',
        !stacked && 'md:flex-row md:items-center md:justify-between',
        onDark ? 'border-white/15 bg-white/[0.04]' : 'border-line bg-paper',
        className,
      )}
    >
      <ul className={cn('flex gap-x-6 gap-y-2 text-[13.5px]', stacked ? 'flex-col' : 'flex-wrap', onDark ? 'text-white/80' : 'text-ink-2')}>
        {(t.raw('principles') as string[]).slice(0, short ? 3 : undefined).map((p) => (
          <li key={p} className="flex items-center gap-1.5">
            <ShieldCheck aria-hidden className={cn('h-4 w-4', onDark ? 'text-mint' : 'text-accent')} />
            {p}
          </li>
        ))}
      </ul>
      <DsButton href="/plateforme/ia" variant="link" arrow className={cn(stacked && 'self-start', onDark && 'text-mint')}>
        {t('more')}
      </DsButton>
    </div>
  );
}
