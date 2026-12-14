import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  type Lang,
  ViewState,
  detectLangFromPath,
  isLegacyLoader,
  preloadAssets,
  translations,
} from '../data/i18n';

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  loadingProgress: number;
  loadingStatus: string;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() =>
    typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'tr',
  );
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.LOADING);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const t = translations[lang];
  const [loadingStatus, setLoadingStatus] = useState<string>(t.loadingInitial);

  const setLang = (next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
  };

  useEffect(() => {
    const onPop = () => {
      setLangState(detectLangFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (currentView !== ViewState.LOADING) return;
    let cancelled = false;
    const timers: number[] = [];

    if (isLegacyLoader) {
      const steps = [10, 30, 60, 85, 100].map((p, i) => ({
        p,
        s: t.loadingSteps[i],
      }));
      let idx = 0;
      const interval = window.setInterval(() => {
        if (idx < steps.length) {
          setLoadingProgress(steps[idx].p);
          setLoadingStatus(steps[idx].s);
          idx++;
        } else {
          window.clearInterval(interval);
          timers.push(window.setTimeout(() => setCurrentView(ViewState.HUB), 500));
        }
      }, 600);
      return () => {
        window.clearInterval(interval);
        timers.forEach(window.clearTimeout);
      };
    }

    const minDuration = 1200;
    const start = performance.now();
    const stageFor = (progress: number) =>
      t.loadingStages[
        Math.min(t.loadingStages.length - 2, Math.floor(progress * (t.loadingStages.length - 1)))
      ];

    setLoadingStatus(stageFor(0));
    preloadAssets(lang, (progress) => {
      if (!cancelled) {
        setLoadingProgress(Math.round(progress * 100));
        setLoadingStatus(stageFor(progress));
      }
    }).then(() => {
      if (cancelled) return;
      const remaining = Math.max(0, minDuration - (performance.now() - start));
      timers.push(
        window.setTimeout(() => {
          setLoadingProgress(100);
          setLoadingStatus(t.loadingStages[t.loadingStages.length - 1]);
          timers.push(window.setTimeout(() => !cancelled && setCurrentView(ViewState.HUB), 450));
        }, remaining),
      );
    });

    return () => {
      cancelled = true;
      timers.forEach(window.clearTimeout);
    };
  }, [currentView, lang, t]);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        currentView,
        setCurrentView,
        isDarkMode,
        toggleTheme: () => setIsDarkMode((d) => !d),
        loadingProgress,
        loadingStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
};
