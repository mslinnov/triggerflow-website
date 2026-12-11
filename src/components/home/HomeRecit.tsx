'use client';

/*
 * L'intro animée de l'accueil : le récit de la page d'atterrissage CRM hôtelier (ouverture, nuée, objets 3D, séjour
 * de Sophie), sous l'en-tête du site. La suite de l'accueil remonte en rideau sur la fin du récit, comme sur la page
 * d'atterrissage.
 */

import { useEffect, type ReactNode } from 'react';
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

export function HomeRecit({ textes, chiffres, logos, children }: HomeRecitProps) {
  const fixe = useFixe();
  useEnTeteDuSite();
  return (
    <>
      <Immersion textes={textes} chiffres={chiffres} logos={logos} />
      <div className={cn('relative z-[45] bg-white', rideau(fixe))}>{children}</div>
    </>
  );
}
