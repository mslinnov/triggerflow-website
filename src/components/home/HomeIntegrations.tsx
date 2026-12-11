import { useTranslations } from 'next-intl';
import { BadgeCheck, CreditCard, KeyRound, MessagesSquare, Server, Star, Workflow } from 'lucide-react';
import { DsButton } from '@/components/ds';

/**
 * Les familles d'intégrations, dans l'ordre de `home2.integrations.families`. Des icônes, pas des logos : un prospect
 * équipé d'un autre outil ne doit pas croire qu'il lui faut l'un de ceux-là. La liste complète est sur /integrations.
 */
const ICONES = [Server, KeyRound, CreditCard, Star, MessagesSquare, Workflow] as const;

/** Intégrations : texte à gauche, familles d'intégrations en icônes à droite, lien vers la liste complète. */
export function HomeIntegrations() {
  const t = useTranslations('home2.integrations');
  return (
    <div className="mt-20 grid overflow-hidden rounded-2xl bg-white text-ink lg:grid-cols-[0.9fr_1.6fr]">
      <div className="flex flex-col justify-center bg-paper p-8 md:p-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">{t('eyebrow')}</p>
        <p className="mt-3 text-[26px] font-medium leading-tight tracking-[-0.015em]">{t('title')}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-2">{t('text')}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {(t.raw('keywords') as string[]).map((k) => (
            <li key={k} className="rounded-full border border-line bg-white px-3 py-1 text-[13px] text-ink">
              {k}
            </li>
          ))}
        </ul>
        <p className="mt-6 flex items-center gap-2 rounded-lg bg-mint/60 px-3 py-2 text-[13.5px] font-medium text-accent-hover">
          <BadgeCheck aria-hidden className="h-4 w-4 shrink-0" />
          {t('free')}
        </p>
        <DsButton href="/integrations" variant="link" arrow className="mt-4 self-start">
          {t('more')}
        </DsButton>
      </div>
      <ul className="grid auto-rows-fr sm:grid-cols-2">
        {(t.raw('families') as { title: string; text: string }[]).map((f, i) => {
          const Icone = ICONES[i % ICONES.length];
          return (
            <li key={f.title} className="flex items-center gap-4 border-b border-line px-6 py-6 sm:border-l md:px-8">
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-mint/60">
                <Icone className="size-5 text-accent" strokeWidth={1.75} />
              </span>
              <span>
                <span className="block text-[16px] font-medium text-ink">{f.title}</span>
                <span className="mt-1 block text-[14px] leading-snug text-ink-2">{f.text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
