import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { AnimatePresence, motion } from 'framer-motion';
import { VillageScene } from '../game/VillageScene';
import { useApp } from './AppContext';
import { translations } from '../data/i18n';
import { WelcomeModal } from './WelcomeModal';
import { TouchJoystick } from './TouchJoystick';
import { isProOverlayOpen, PRO_OVERLAY_CHANGE } from '../audio/soundManager';

let welcomeDismissed = false;
const isCoarse =
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export const VillageHub: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const { lang, setCurrentView } = useApp();
  const t = translations[lang];
  const [ready, setReady] = useState(false);
  const [showWelcome, setShowWelcome] = useState(!welcomeDismissed);

  useEffect(() => {
    if (!containerRef.current) return;

    const w = containerRef.current.clientWidth || window.innerWidth || 1280;
    const h = containerRef.current.clientHeight || window.innerHeight || 800;

    const makeConfig = (type: number): Phaser.Types.Core.GameConfig => ({
      type,
      parent: containerRef.current!,
      width: w,
      height: h,
      pixelArt: true,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
          debugBodyColor: 0xff0000,
          debugStaticBodyColor: 0xff0000,
          debugShowVelocity: false,
        },
      },
      scene: new VillageScene(lang, (view) => setCurrentView(view)),
      backgroundColor: '#1a1a1a',
    });

    let game: Phaser.Game;
    try {
      game = new Phaser.Game(makeConfig(Phaser.AUTO));
    } catch {
      game = new Phaser.Game(makeConfig(Phaser.CANVAS));
    }
    gameRef.current = game;

    if (new URLSearchParams(window.location.search).has('debug')) {
      (window as unknown as { __village: Phaser.Game }).__village = game;
    }
    if (showWelcome) {
      game.input.enabled = false;
    }

    const fadeTimer = window.setTimeout(() => setReady(true), 300);

    const onResize = () => {
      gameRef.current?.scale.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.clearTimeout(fadeTimer);
      window.removeEventListener('resize', onResize);
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [lang, setCurrentView]);

  useEffect(() => {
    const syncOverlay = (open: boolean) => {
      const g = gameRef.current;
      if (!g) return;
      if (g.input.keyboard) g.input.keyboard.enabled = !open;
      if (open) g.loop.sleep();
      else g.loop.wake();
    };
    const onOverlay = (e: Event) => syncOverlay((e as CustomEvent<boolean>).detail);
    window.addEventListener(PRO_OVERLAY_CHANGE, onOverlay);
    gameRef.current?.events.once(Phaser.Core.Events.READY, () => syncOverlay(isProOverlayOpen()));
    return () => window.removeEventListener(PRO_OVERLAY_CHANGE, onOverlay);
  }, []);

  useEffect(() => {
    if (!showWelcome && gameRef.current) {
      gameRef.current.input.enabled = true;
    }
  }, [showWelcome]);

  const handleJoystick = (x: number, y: number) => {
    if (!gameRef.current || showWelcome) return;
    const scene = gameRef.current.scene.getScene('HubScene') as VillageScene | undefined;
    scene?.updateJoystick(x, y);
  };

  const closeWelcome = () => {
    welcomeDismissed = true;
    setShowWelcome(false);
  };

  return (
    <div className="relative h-screen w-full select-none overflow-hidden bg-[#1a1a1a]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.5 }}
        ref={containerRef}
        className={`h-full w-full transition-[filter,transform] duration-500 ${
          showWelcome ? 'scale-[1.03] blur-[3px]' : ''
        }`}
      />

      <AnimatePresence>{showWelcome && <WelcomeModal onClose={closeWelcome} />}</AnimatePresence>

      {isCoarse && (
        <div className={showWelcome ? 'pointer-events-none' : ''}>
          <TouchJoystick onMove={handleJoystick} />
        </div>
      )}

      <div
        className={`pointer-events-none absolute bottom-12 left-12 z-10 hidden ${
          isCoarse ? '' : 'md:block'
        } transition-opacity duration-500 ${showWelcome ? 'opacity-0' : 'opacity-100'}`}
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/40 px-4 py-2 backdrop-blur-md">
            <div className="flex gap-1">
              {['W', 'A', 'S', 'D'].map((k) => (
                <span
                  key={k}
                  className="flex h-6 w-6 items-center justify-center rounded border border-white/20 bg-white/5 text-[10px] font-bold text-white"
                >
                  {k}
                </span>
              ))}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-gray-200">
              {t.walk}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
