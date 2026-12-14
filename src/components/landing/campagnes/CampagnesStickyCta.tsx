'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { primaryButton } from './primitives';

/**
 * Barre de rattrapage sur téléphone et tablette : un bouton qui remonte au
 * formulaire du héros. Masquée tant qu'un formulaire (`[data-capture]`) est à
 * l'écran, et en haut de page. Le rembourrage bas suit l'encoche des iPhone.
 */
export function CampagnesStickyCta() {
  const t = useTranslations('lpCampagnes.sticky');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const forms = Array.from(document.querySelectorAll('[data-capture]'));
    const onScreen = new Set<Element>();
    const update = () => setVisible(onScreen.size === 0 && window.scrollY > 200);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      update();
    });
    forms.forEach((form) => observer.observe(form));
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t border-[var(--up-line)] bg-[var(--up-surface)]/95 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-200 lg:hidden',
        visible ? 'translate-y-0' : 'pointer-events-none translate-y-full'
      )}
    >
      <a href="#guide" tabIndex={visible ? undefined : -1} className={cn(primaryButton, 'w-full')}>
        {t('cta')}
      </a>
    </div>
  );
}
