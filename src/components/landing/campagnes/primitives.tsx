import { cn } from '@/lib/utils';

/**
 * Primitives visuelles de la landing des campagnes (maquette validée le
 * 26/11/2026). Jetons `--up-*` partagés avec les landings jumelles, `--cp-*`
 * propres à cette page (globals.css, sélecteur `[data-lp='campagnes']`).
 */

/** Bouton principal pêche, encre sombre dans les deux thèmes. */
export const primaryButton =
  'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full bg-[var(--up-highlight)] px-6 py-3 ' +
  'text-[15px] font-medium text-[var(--up-highlight-ink)] transition-[filter,transform] duration-200 hover:brightness-95 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--up-accent)] focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-[var(--up-bg)] active:translate-y-[1px] disabled:pointer-events-none disabled:opacity-60';

/** Bouton sombre du pont vers le rendez-vous. */
export const darkButton =
  'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full bg-[var(--up-ink)] px-6 py-3 ' +
  'text-[15px] font-medium text-[var(--up-bg)] transition-opacity duration-200 hover:opacity-90 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--up-accent)] focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-[var(--up-bg)] active:translate-y-[1px]';

/** Lien souligné discret (« Réserver 30 minutes », cartes des livres blancs). */
export const quietLink =
  'text-[15px] text-[var(--up-ink)] underline decoration-[var(--up-ink)]/30 underline-offset-[6px] ' +
  'transition-colors hover:decoration-[var(--up-accent)]';

/** Largeur et gouttières communes à toutes les sections. */
export const wrap = 'mx-auto max-w-[1240px] px-4 lg:px-8';

/** Rythme vertical des sections : 64 px sur téléphone, 104 px sur grand écran. */
export const sectionY = 'py-16 lg:py-[104px]';

/** Chiffre en Plex Condensed, pêche foncé (pêche en thème sombre). */
export function Figure({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'block font-[family-name:var(--font-plex-condensed)] font-semibold leading-none tracking-[-0.02em] text-[var(--cp-figure)] [font-variant-numeric:tabular-nums]',
        className
      )}
    >
      {children}
    </span>
  );
}

/** Titre de section : une phrase, sa seconde moitié en vert. */
export function Heading2({ lead, accent, className }: { lead: string; accent: string; className?: string }) {
  return (
    <h2
      className={cn(
        'mb-3.5 text-balance text-[30px] font-medium leading-[1.1] tracking-[-0.03em] lg:text-[46px] lg:leading-[1.06]',
        className
      )}
    >
      {lead} <span className="text-[var(--up-accent-text)]">{accent}</span>
    </h2>
  );
}

/** Pastille au-dessus d'un titre. */
export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'mb-5 inline-block rounded-full bg-[var(--up-accent-wash)] px-3 py-1.5 text-[13px] font-medium text-[var(--up-accent-text)]',
        className
      )}
    >
      {children}
    </span>
  );
}

/** Ligne de méthode, discrète, sous les chiffres. */
export function Method({ children }: { children: React.ReactNode }) {
  return <p className="mt-7 max-w-[760px] text-[13px] leading-relaxed text-[var(--up-ink-muted)]">{children}</p>;
}

/** Chapeau de section. */
export function Lead({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('max-w-[600px] text-lg leading-relaxed text-[var(--up-ink-soft)] [&_strong]:font-semibold [&_strong]:text-[var(--up-ink)]', className)}>
      {children}
    </p>
  );
}
