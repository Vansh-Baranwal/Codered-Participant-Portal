import { useSyncExternalStore } from 'react';

export const PRO_OVERLAY_CHANGE = 'pro-overlay-change';
export const PRO_OVERLAY_REQUEST = 'pro-overlay-request';

let proOverlayOpen = false;
export const isProOverlayOpen = () => proOverlayOpen;
export const setProOverlayOpen = (open: boolean) => {
  if (proOverlayOpen !== open) {
    proOverlayOpen = open;
    window.dispatchEvent(new CustomEvent(PRO_OVERLAY_CHANGE, { detail: open }));
  }
};
export const requestProOverlay = () => window.dispatchEvent(new Event(PRO_OVERLAY_REQUEST));

const BGM_URL = '/audio/good-morning.mp3';
const SFX_MAP = {
  cow: ['moo-1', 'moo-2', 'moo-3', 'moo-4', 'moo-5'],
  chicken: ['cluck-1', 'cluck-2', 'cluck-3', 'cluck-4'],
} as const;
const PITCH_RANGE = {
  cow: [0.92, 1.08],
  chicken: [0.9, 1.15],
} as const;

const STORAGE_KEY = 'village-music';
const BGM_VOLUME = 0.35;
const FADE_SECONDS = 0.6;
const ALL_SFX = [...SFX_MAP.cow, ...SFX_MAP.chicken];

let musicEnabled = false;
const listeners = new Set<() => void>();

try {
  musicEnabled = localStorage.getItem(STORAGE_KEY) === 'on';
} catch {
  // ignore storage errors
}

const shouldPlay = () => musicEnabled && !isProOverlayOpen();

let audioCtx: AudioContext | null = null;
let bgmGain: GainNode | null = null;
let bgmAudio: HTMLAudioElement | null = null;
let pauseTimer: number | undefined;
const sfxBuffers = new Map<string, AudioBuffer | null>();

const getAudioCtx = (): AudioContext | null => {
  if (audioCtx) return audioCtx;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  const navWithSession = navigator as Navigator & { audioSession?: { type: string } };
  if (navWithSession.audioSession) {
    navWithSession.audioSession.type = 'playback';
  }
  audioCtx = new Ctor();
  return audioCtx;
};

const preloadSfx = () => {
  const ctx = getAudioCtx();
  if (!ctx) return;
  for (const name of ALL_SFX) {
    if (sfxBuffers.has(name)) continue;
    sfxBuffers.set(name, null);
    fetch(`/audio/sfx/${name}.mp3`)
      .then((r) => r.arrayBuffer())
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => sfxBuffers.set(name, decoded))
      .catch(() => sfxBuffers.delete(name));
  }
};

const unlockAudio = () => {
  const ctx = getAudioCtx();
  if (ctx && ctx.state !== 'running') {
    ctx.resume().catch(() => {});
  }
  preloadSfx();
};

const getBgm = (): HTMLAudioElement => {
  if (bgmAudio) return bgmAudio;
  bgmAudio = new Audio(BGM_URL);
  bgmAudio.loop = true;
  bgmAudio.preload = 'none';
  const ctx = getAudioCtx();
  if (ctx) {
    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0;
    ctx.createMediaElementSource(bgmAudio).connect(bgmGain).connect(ctx.destination);
  } else {
    bgmAudio.volume = BGM_VOLUME;
  }
  return bgmAudio;
};

const rampGain = (target: number) => {
  if (!audioCtx || !bgmGain) return;
  const g = bgmGain.gain;
  const now = audioCtx.currentTime;
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.linearRampToValueAtTime(target, now + FADE_SECONDS);
};

let waitingUnlock = false;

const startBgm = () => {
  window.clearTimeout(pauseTimer);
  const audio = getBgm();
  rampGain(BGM_VOLUME);
  audio.play().then(
    () => {
      if (!shouldPlay()) stopBgm();
    },
    () => {
      if (waitingUnlock) return;
      waitingUnlock = true;
      const onInteract = () => {
        window.removeEventListener('click', onInteract);
        window.removeEventListener('keydown', onInteract);
        waitingUnlock = false;
        unlockAudio();
        if (shouldPlay()) startBgm();
      };
      window.addEventListener('click', onInteract);
      window.addEventListener('keydown', onInteract);
    },
  );
};

const stopBgm = () => {
  if (!bgmAudio) return;
  window.clearTimeout(pauseTimer);
  if (!bgmGain) {
    bgmAudio.pause();
    return;
  }
  rampGain(0);
  pauseTimer = window.setTimeout(() => {
    if (!shouldPlay()) bgmAudio?.pause();
  }, FADE_SECONDS * 1000 + 50);
};

const syncPlayback = () => (shouldPlay() ? startBgm() : stopBgm());

export const toggleMusic = (enabled: boolean) => {
  musicEnabled = enabled;
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // ignore
  }
  if (enabled) unlockAudio();
  syncPlayback();
  listeners.forEach((fn) => fn());
};

let audioInitialized = false;
export const initVillageAudio = () => {
  if (audioInitialized) return;
  audioInitialized = true;
  window.addEventListener(PRO_OVERLAY_CHANGE, syncPlayback);
  if (musicEnabled) syncPlayback();
};

const lastPlayed: Record<string, string> = {};
const randRange = (min: number, max: number) => min + Math.random() * (max - min);

export const playAnimalSound = (kind: 'cow' | 'chicken', volume = 0.5) => {
  if (!shouldPlay() || !audioCtx || audioCtx.state !== 'running') return;
  const candidates = SFX_MAP[kind].filter((n) => n !== lastPlayed[kind] && sfxBuffers.get(n));
  if (!candidates.length) {
    preloadSfx();
    return;
  }
  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  lastPlayed[kind] = picked;
  const buffer = sfxBuffers.get(picked);
  if (!buffer) return;

  const src = audioCtx.createBufferSource();
  const gain = audioCtx.createGain();
  src.buffer = buffer;
  src.playbackRate.value = randRange(PITCH_RANGE[kind][0], PITCH_RANGE[kind][1]);

  const now = audioCtx.currentTime;
  const end = now + buffer.duration / src.playbackRate.value;
  const vol = volume * randRange(0.85, 1.05);

  gain.gain.setValueAtTime(vol, now);
  gain.gain.setValueAtTime(vol, Math.max(now, end - 0.05));
  gain.gain.linearRampToValueAtTime(0, end);
  src.connect(gain).connect(audioCtx.destination);
  src.start(now);
  src.stop(end + 0.02);
};

export const useMusicEnabled = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => musicEnabled,
    () => false,
  );
