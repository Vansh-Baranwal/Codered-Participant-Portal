import React, { useEffect, useRef } from 'react';
import { getProMeta, ProfessionalPage } from './ProfessionalPage';
import { useApp } from './AppContext';

export const ProfessionalOverlay: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { lang } = useApp();
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prevTitle = document.title;
    const slugMatch = window.location.pathname.match(/\/projects\/([a-z0-9-]+)$/);
    document.title = getProMeta(lang, slugMatch?.[1] ?? null).title;

    const prevFocus = document.activeElement as HTMLElement | null;
    overlayRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.title = prevTitle;
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose, lang]);

  return (
    <div
      ref={overlayRef}
      className="pro-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Professional portfolio"
      tabIndex={-1}
    >
      <ProfessionalPage mode="overlay" path={window.location.pathname} onBackToVillage={onClose} />
    </div>
  );
};
