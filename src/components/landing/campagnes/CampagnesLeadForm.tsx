'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Loader2 } from 'lucide-react';
import { trackMetaEvent } from '@/components/analytics/MetaPixel';
import { getAttribution } from '@/lib/attribution';
import { trackAdsConversion } from '@/lib/ads';
import { safeDownloadUrl } from '@/lib/lead-magnet-download';
import { cn } from '@/lib/utils';
import { LeadMagnetSuccess } from '../LeadMagnetSuccess';
import { primaryButton } from './primitives';

/**
 * Formulaire de conversion : l'adresse e-mail, et rien d'autre, comme sur les
 * landings jumelles (voir `ClientsOtaLeadForm`, mêmes conséquences assumées :
 * relance sans nom propre, fiche prospect nommée d'après le domaine).
 *
 * Deux présentations : en ligne dans le hero (champ et bouton côte à côte,
 * capture dès le premier écran), empilée dans le panneau final.
 */

/** Slug du guide tel que le backend le connaît (liste fermée de `/api/leads`). */
const MAGNET = 'campagnes';

type Status = 'idle' | 'submitting' | 'success' | 'error';

interface CampagnesLeadFormProps {
  /** Préfixe des identifiants de champs, explicite pour éviter une divergence d'hydratation. */
  idPrefix: string;
  layout: 'inline' | 'stacked';
  className?: string;
}

export function CampagnesLeadForm({ idPrefix, layout, className }: CampagnesLeadFormProps) {
  const t = useTranslations('lpCampagnes.form');
  const locale = useLocale();
  const [status, setStatus] = useState<Status>('idle');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setStatus('submitting');
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.get('email'),
          source: 'fb-campagnes',
          goal: 'whitepaper',
          locale,
          honeypot: data.get('company'),
          attribution: getAttribution() ?? undefined,
          magnet: MAGNET,
        }),
      });

      const payload = (await response.json().catch(() => null)) as { success?: boolean; downloadUrl?: unknown } | null;
      if (!response.ok || !payload?.success) {
        setStatus('error');
        return;
      }

      trackMetaEvent('Lead', { content_name: 'lp-campagnes' });
      trackAdsConversion('lead');
      window.gtag?.('event', 'generate_lead', { form: 'campagnes' });
      setDownloadUrl(safeDownloadUrl(payload.downloadUrl));
      setStatus('success');
      form.reset();
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <LeadMagnetSuccess
        title={t('successTitle')}
        ready={t('successReady')}
        download={t('download')}
        fallback={t('successFallback')}
        downloadUrl={downloadUrl}
        className={className}
      />
    );
  }

  const inline = layout === 'inline';

  return (
    <form onSubmit={handleSubmit} className={cn('relative', className)}>
      {/* Piège à robots : invisible, hors tabulation, masqué aux lecteurs d'écran. */}
      <div className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${idPrefix}-company`}>Société</label>
        <input id={`${idPrefix}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={cn(inline ? 'flex max-w-[640px] flex-wrap gap-2' : 'flex flex-col gap-2.5')}>
        <label htmlFor={`${idPrefix}-email`} className="sr-only">
          {t('email')}
        </label>
        <input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t('email')}
          className={cn(
            'min-h-11 border border-[var(--up-line-strong)] bg-[var(--up-surface)] text-[15px] text-[var(--up-ink)]',
            'placeholder:text-[var(--up-ink-muted)] focus:border-[var(--up-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--up-accent)]/25',
            inline ? 'flex-[1_1_240px] rounded-full px-5 py-3' : 'w-full rounded-xl px-3.5 py-3.5'
          )}
        />
        <button type="submit" disabled={status === 'submitting'} className={cn(primaryButton, 'gap-2', !inline && 'w-full')}>
          {status === 'submitting' && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.2} aria-hidden />}
          {t('submit')}
        </button>
      </div>

      {status === 'error' && (
        <p role="alert" className="mt-3 text-sm font-medium text-[var(--up-danger)]">
          {t('error')}
        </p>
      )}

      <p className="mt-3 text-xs leading-relaxed text-[var(--up-ink-muted)]">{t('privacy')}</p>
    </form>
  );
}
