import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './components/AppContext';
import { proPath, ViewState, villagePath } from './data/i18n';
import {
  initVillageAudio,
  PRO_OVERLAY_REQUEST,
  setProOverlayOpen,
} from './audio/soundManager';
import { LoadingScreen } from './components/LoadingScreen';
import { VillageHub } from './components/VillageHub';
import { ProjectsInterior } from './components/ProjectsInterior';
import { SocialInterior } from './components/SocialInterior';
import { GalleryInterior } from './components/GalleryInterior';
import { HudControls } from './components/HudControls';

const ProfessionalOverlay = lazy(() =>
  import('./components/ProfessionalOverlay').then((m) => ({ default: m.ProfessionalOverlay })),
);

const isProPath = (pathname: string) =>
  pathname === '/professional' || pathname.startsWith('/professional/');

const AppShell: React.FC = () => {
  const { lang, currentView } = useApp();
  const [proOpen, setProOpen] = useState(
    () => typeof window !== 'undefined' && isProPath(window.location.pathname),
  );

  const openPro = useCallback(() => {
    if (!isProPath(window.location.pathname)) {
      window.history.pushState({ pro: true }, '', proPath(lang));
    }
    setProOpen(true);
  }, [lang]);

  const closePro = useCallback(() => {
    window.history.pushState(null, '', villagePath(lang));
    setProOpen(false);
  }, [lang]);

  useEffect(() => {
    const onPop = () => setProOpen(isProPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    setProOverlayOpen(proOpen);
  }, [proOpen]);

  useEffect(() => {
    window.addEventListener(PRO_OVERLAY_REQUEST, openPro);
    return () => window.removeEventListener(PRO_OVERLAY_REQUEST, openPro);
  }, [openPro]);

  useEffect(() => {
    if (currentView === ViewState.HUB) initVillageAudio();
  }, [currentView]);

  const showHud = !proOpen && (currentView === ViewState.LOADING || currentView === ViewState.HUB);

  const renderView = () => {
    switch (currentView) {
      case ViewState.LOADING:
        return <LoadingScreen />;
      case ViewState.HUB:
        return <VillageHub />;
      case ViewState.PORTFOLIO:
        return <ProjectsInterior />;
      case ViewState.ARCADE:
        return <SocialInterior />;
      case ViewState.GALLERY:
        return <GalleryInterior />;
      default:
        return <VillageHub />;
    }
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-gray-900 font-sans text-white">
      <AnimatePresence mode="wait">
        <motion.main
          key={currentView}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative h-full w-full"
        >
          {renderView()}
        </motion.main>
      </AnimatePresence>

      {showHud && <HudControls onOpenPro={openPro} />}

      {proOpen && (
        <Suspense
          fallback={<div className="fixed inset-0 z-[10050] bg-[#faf6ee] dark:bg-[#161a2b]" />}
        >
          <ProfessionalOverlay onClose={closePro} />
        </Suspense>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <MotionConfig reducedMotion="user">
    <AppProvider>
      <AppShell />
    </AppProvider>
  </MotionConfig>
);

export default App;
