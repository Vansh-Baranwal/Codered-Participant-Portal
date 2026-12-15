import React from 'react';
import { useApp } from './AppContext';
import { ViewState } from '../data/i18n';
import { Eyebrow, InteriorShell, PAPER_CARD_CLASS, ScrollReveal } from './PixelDrawings';

interface ChallengeConfig {
  num: string;
  title: string;
  markWord: string;
  subtitle: string;
  lastView: string;
}

const CHALLENGES: Record<'PORTFOLIO' | 'ARCADE' | 'GALLERY', ChallengeConfig> = {
  PORTFOLIO: {
    num: '01',
    title: 'Challenge 1',
    markWord: 'Challenge 1',
    subtitle: 'Codered’26 — Challenge 1.',
    lastView: 'PORTFOLIO',
  },
  ARCADE: {
    num: '02',
    title: 'Challenge 2',
    markWord: 'Challenge 2',
    subtitle: 'Codered’26 — Challenge 2.',
    lastView: 'ARCADE',
  },
  GALLERY: {
    num: '03',
    title: 'Challenge 3',
    markWord: 'Challenge 3',
    subtitle: 'Codered’26 — Challenge 3.',
    lastView: 'GALLERY',
  },
};

export const ChallengePage: React.FC<{ variant: 'PORTFOLIO' | 'ARCADE' | 'GALLERY' }> = ({
  variant,
}) => {
  const { setCurrentView } = useApp();
  const cfg = CHALLENGES[variant];

  const handleBack = () => {
    sessionStorage.setItem('lastView', cfg.lastView);
    setCurrentView(ViewState.HUB);
  };

  return (
    <InteriorShell
      title={cfg.title}
      markWord={cfg.markWord}
      subtitle={cfg.subtitle}
      eyebrow={<Eyebrow n={cfg.num}>CODERED’26</Eyebrow>}
      onBack={handleBack}
    >
      <ScrollReveal slot={3} immediate className="mt-8">
        <div className={`${PAPER_CARD_CLASS} p-6 md:p-8`}>
          <p className="font-pixel text-[10px] uppercase tracking-[0.16em] text-[#8d5d42]">
            {cfg.title}
          </p>
          <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-[#262b44]">
            {cfg.title} Workspace
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#5b6075]">
            Welcome to {cfg.title} of Codered’26.
          </p>
        </div>
      </ScrollReveal>
    </InteriorShell>
  );
};
