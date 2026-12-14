import React from 'react';
import { Briefcase } from 'lucide-react';
import { useApp } from './AppContext';
import { proPath, translations } from '../data/i18n';

const BTN_SHADOW = 'absolute inset-0 rounded-xl bg-[#b86f50] translate-y-1';
const BTN_FACE =
  'relative flex items-center gap-2 rounded-xl border-2 border-[#b86f50] bg-[#e4a672] text-[#4a2f22] font-heading font-bold leading-none shadow-lg transition-transform group-hover:brightness-105 group-active:translate-y-1';

export const HudControls: React.FC<{ onOpenPro: () => void }> = ({ onOpenPro }) => {
  const { lang } = useApp();
  const t = translations[lang];

  return (
    <div className="fixed right-3 top-3 z-[10000] flex select-none items-center gap-2 md:right-5 md:top-5">
      <a
        href={proPath(lang)}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          onOpenPro();
        }}
        className="group relative"
        aria-label={t.proButtonAria}
      >
        <span className={BTN_SHADOW} />
        <span className={`${BTN_FACE} px-3 py-2 text-sm md:px-4 md:py-2.5 md:text-[15px]`}>
          <Briefcase size={17} strokeWidth={2.5} aria-hidden="true" />
          <span className="hidden sm:inline">{t.proButton}</span>
          <span className="sm:hidden">{t.proButtonShort}</span>
        </span>
      </a>
    </div>
  );
};
