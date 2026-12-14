import React from 'react';
import { Briefcase, Volume2, VolumeX } from 'lucide-react';
import { useApp } from './AppContext';
import { proPath, translations, villagePath } from '../data/i18n';
import { toggleMusic, useMusicEnabled } from '../audio/soundManager';

const BTN_SHADOW = 'absolute inset-0 rounded-xl bg-[#b86f50] translate-y-1';
const BTN_FACE =
  'relative flex items-center gap-2 rounded-xl border-2 border-[#b86f50] bg-[#e4a672] text-[#4a2f22] font-heading font-bold leading-none shadow-lg transition-transform group-hover:brightness-105 group-active:translate-y-1';

const SoundToggleButton: React.FC = () => {
  const { lang } = useApp();
  const t = translations[lang];
  const enabled = useMusicEnabled();
  const label = enabled ? t.musicOn : t.musicOff;

  return (
    <button
      type="button"
      onClick={() => toggleMusic(!enabled)}
      className="group relative"
      aria-label={label}
      aria-pressed={enabled}
      title={label}
    >
      <span className={BTN_SHADOW} />
      <span className={`${BTN_FACE} p-2 md:p-2.5`}>
        {enabled ? (
          <Volume2 size={17} strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <VolumeX size={17} strokeWidth={2.5} aria-hidden="true" className="opacity-70" />
        )}
      </span>
    </button>
  );
};

export const HudControls: React.FC<{ onOpenPro: () => void }> = ({ onOpenPro }) => {
  const { lang, setLang } = useApp();
  const t = translations[lang];
  const nextLang = lang === 'en' ? 'tr' : 'en';

  const handleLangClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    window.history.pushState(null, '', villagePath(nextLang));
    setLang(nextLang);
  };

  return (
    <div className="fixed right-3 top-3 z-[10000] flex select-none items-center gap-2 md:right-5 md:top-5">
      <SoundToggleButton />

      <a
        href={villagePath(nextLang)}
        lang={nextLang}
        onClick={handleLangClick}
        className="group relative"
        aria-label={t.langSwitchAria}
      >
        <span className={BTN_SHADOW} />
        <span className={`${BTN_FACE} gap-0.5 p-1 text-xs md:text-[13px]`}>
          {(['tr', 'en'] as const).map((code) => (
            <span
              key={code}
              aria-hidden="true"
              className={`rounded-md px-1.5 py-1 md:py-1.5 ${
                code === lang ? 'bg-[#4a2f22] text-[#f3e5c2]' : 'text-[#4a2f22]/70'
              }`}
            >
              {code.toUpperCase()}
            </span>
          ))}
        </span>
      </a>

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
