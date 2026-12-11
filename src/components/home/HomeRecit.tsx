'use client';

/*
 * L'intro animée de l'accueil : le récit de la page d'atterrissage CRM hôtelier (ouverture, nuée, objets 3D, séjour
 * de Sophie), sous l'en-tête du site. La suite de l'accueil remonte en rideau sur la fin du récit, comme sur la page
 * d'atterrissage.
 */

import { useEffect, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowDown } from 'lucide-react';
import { TrustStrip } from '@/components/ds/TrustStrip';
import { Immersion, useFixe, type TextesImmersion } from '@/components/landing/crm-hotelier/Immersion';
import type { Chiffres } from '@/components/landing/crm-hotelier/histoire';
import type { Logo } from '@/components/landing/crm-hotelier/Logos';
import { poserEnTete } from '@/components/landing/crm-hotelier/moteur';
import { rideau } from '@/components/landing/crm-hotelier/versions';
import { cn } from '@/lib/utils';

interface HomeRecitProps {
  textes: TextesImmersion;
  chiffres: Chiffres;
  logos: readonly Logo[];
  /** La suite de l'accueil (rendue au serveur). */
  children: ReactNode;
}

/** Suit la hauteur de l'en-tête du site (le bandeau d'annonce peut être fermé) pour épingler la scène juste dessous. */
function useEnTeteDuSite() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('body header');
    if (!header) return;
    const mesurer = () => poserEnTete(Math.round(header.getBoundingClientRect().height));
    mesurer();
    const ro = new ResizeObserver(mesurer);
    ro.observe(header);
    return () => {
      ro.disconnect();
      poserEnTete(null);
    };
  }, []);
}

/** Ancre de la suite de l'accueil, pour passer l'intro. */
const APRES = 'apres-intro';

export function HomeRecit({ textes, chiffres, logos, children }: HomeRecitProps) {
  const t = useTranslations('home2.intro');
  const fixe = useFixe();
  useEnTeteDuSite();
  const sousActions = (
    <div className="mt-7 flex flex-col items-center gap-4">
      <TrustStrip onDark />
      <a href={`#${APRES}`} className="inline-flex items-center gap-1.5 text-[14px] text-white/70 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white">
        {t('skip')}
        <ArrowDown aria-hidden className="h-3.5 w-3.5" />
      </a>
    </div>
  );
  return (
    <>
      <Immersion textes={textes} chiffres={chiffres} logos={logos} sousActions={sousActions} />
      <div id={APRES} className={cn('relative z-[45] bg-white', rideau(fixe))}>
        {children}
      </div>
    </>
  );
}
