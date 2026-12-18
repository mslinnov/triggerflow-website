'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import type { IncludedModules as IncludedModulesValue } from '@/data/pricing';

interface IncludedModulesProps {
  /** Modules compris aujourd'hui. */
  included: IncludedModulesValue;
  /** Modules compris au 1er janvier 2027, pendant l'annonce seulement. */
  upcoming: IncludedModulesValue;
  className?: string;
}

/** Mention « 1 module compris » sous le prix d'une offre, ou « … à partir du 1er janvier 2027 » pendant l'annonce. */
export function IncludedModules({ included, upcoming, className }: IncludedModulesProps) {
  const t = useTranslations('pricing');
  const tChange = useTranslations('priceChange');
  let text: string | null = null;
  if (included === 'all') text = t('includedModulesAll');
  else if (included) text = t('includedModules', { count: included });
  else if (typeof upcoming === 'number') text = tChange('upcomingModules', { count: upcoming });
  if (!text) return null;
  return <p className={cn('mt-1 text-xs font-semibold', className)}>{text}</p>;
}
