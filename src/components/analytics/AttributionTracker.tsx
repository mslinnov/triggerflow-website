'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { CONSENT_CHANGED_EVENT } from '@/lib/cookies';
import { captureAttribution, syncAttributionStorage } from '@/lib/attribution';
import { recordLanding } from '@/lib/demo-source';

/**
 * Lit gclid et UTM à chaque arrivée sur une page, et suit le consentement :
 * accord marketing = attribution gardée 90 jours, refus ou retrait = effacée.
 * Relève aussi le canal de la première page de la visite (demo-source.ts), sans identifiant,
 * pour savoir d'où viennent les démos réservées.
 */
export function AttributionTracker() {
  const pathname = usePathname();

  useEffect(() => {
    captureAttribution(window.location.search, window.location.pathname);
    recordLanding(window);
  }, [pathname]);

  useEffect(() => {
    window.addEventListener(CONSENT_CHANGED_EVENT, syncAttributionStorage);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, syncAttributionStorage);
  }, []);

  return null;
}
