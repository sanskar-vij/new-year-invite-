import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { assets } from '../assets';

const STORAGE_KEY = 'ny2027-invitation-muted';

export interface SoundApi {
  muted: boolean;
  toggle: () => void;
  unlock: () => void;
  pageTurn: () => void;
  chime: () => void;
  sparkle: () => void;
  sealBreak: () => void;
}

const NOOP = () => {};
const SoundContext = createContext<SoundApi>({
  muted: false,
  toggle: NOOP,
  unlock: NOOP,
  pageTurn: NOOP,
  chime: NOOP,
  sparkle: NOOP,
  sealBreak: NOOP,
});

export const SoundProvider = SoundContext.Provider;

export function useSound(): SoundApi {
  return useContext(SoundContext);
}

/**
 * Manages the invitation's party song and Web Audio SFX.
 * Starts the song on first user interaction (unless muted) and stops playback
 * immediately when switching tabs, losing window focus, or closing the page.
 */
export function useAudio(): SoundApi {
  const ctxRef = useRef<AudioContext | null>(null);
  const songRef = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const ensureSong = useCallback((): HTMLAudioElement | null => {
    if (typeof Audio === 'undefined') return null;
    if (!songRef.current) {
      const audio = new Audio(assets.audio.partySong);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.55;
      songRef.current = audio;
    }
    return songRef.current;
  }, []);

  const stopSong = useCallback((resetPosition = false) => {
    const audio = songRef.current;
    if (audio) {
      audio.pause();
      if (resetPosition) {
        try {
          audio.currentTime = 0;
        } catch {
          /* ignore if media not yet ready */
        }
      }
    }
    if (ctxRef.current && ctxRef.current.state === 'running') {
      void ctxRef.current.suspend().catch(() => {});
    }
  }, []);

  const playSong = useCallback(() => {
    if (mutedRef.current) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const audio = ensureSong();
    if (!audio || !audio.paused) return;
    void audio.play().catch(() => {
      /* autoplay requires a user gesture */
    });
  }, [ensureSong]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden || document.visibilityState !== 'visible') {
        stopSong(false);
      }
    };
    const onBlur = () => {
      stopSong(false);
    };
    const onClose = () => {
      stopSong(true);
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onClose);
    window.addEventListener('beforeunload', onClose);
    window.addEventListener('unload', onClose);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onClose);
      window.removeEventListener('beforeunload', onClose);
      window.removeEventListener('unload', onClose);
      stopSong(true);
      if (songRef.current) {
        songRef.current.removeAttribute('src');
        songRef.current.load();
        songRef.current = null;
      }
    };
  }, [stopSong]);

  const getRunningCtx = useCallback((): AudioContext | null => {
    if (mutedRef.current) return null;
    try {
      if (!ctxRef.current) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        ctxRef.current = new AC();
      }
      if (ctxRef.current.state === 'suspended') void ctxRef.current.resume();
      return ctxRef.current.state === 'running' ? ctxRef.current : null;
    } catch {
      return null;
    }
  }, []);

  const unlock = useCallback(() => {
    try {
      if (!ctxRef.current) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AC) ctxRef.current = new AC();
      }
      if (ctxRef.current && ctxRef.current.state === 'suspended' && !mutedRef.current) {
        void ctxRef.current.resume();
      }
    } catch {
      /* audio is optional */
    }
    playSong();
  }, [playSong]);

  /** Paper sliding over paper: a band-passed noise swell. */
  const pageTurn = useCallback(() => {
    unlock();
    const ctx = getRunningCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.55;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const k = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 1.5) * (0.35 + 0.65 * Math.sin(k * Math.PI));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.22);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur);
  }, [getRunningCtx, unlock]);

  /** A small crystal chime when a page settles. */
  const chime = useCallback(() => {
    unlock();
    const ctx = getRunningCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes: Array<[number, number]> = [
      [1046.5, 0.042],
      [1568, 0.022],
      [523.25, 0.018],
    ];
    for (const [freq, vol] of notes) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.3);
    }
  }, [getRunningCtx, unlock]);

  /** Delicate crystalline pluck for tap-fireworks, lantern toggles & card selections. */
  const sparkle = useCallback(() => {
    unlock();
    const ctx = getRunningCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [1318.5, 1975.5];
    freqs.forEach((freq, idx) => {
      const t = now + idx * 0.035;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.032 : 0.02, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }, [getRunningCtx, unlock]);

  /** Warm rising arpeggio when breaking the wax seal or sending an RSVP. */
  const sealBreak = useCallback(() => {
    unlock();
    const ctx = getRunningCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes: Array<[number, number, number]> = [
      [523.25, 0, 0.035],
      [659.25, 0.055, 0.032],
      [783.99, 0.11, 0.03],
      [1046.5, 0.165, 0.04],
    ];
    for (const [freq, delay, vol] of notes) {
      const t = now + delay;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.2);
    }
  }, [getRunningCtx, unlock]);

  const toggle = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      /* private mode */
    }
    if (next) {
      stopSong(false);
    } else {
      unlock();
      playSong();
    }
  }, [playSong, stopSong, unlock]);

  return useMemo(
    () => ({ muted, toggle, unlock, pageTurn, chime, sparkle, sealBreak }),
    [muted, toggle, unlock, pageTurn, chime, sparkle, sealBreak],
  );
}
