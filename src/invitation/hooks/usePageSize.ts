import { createContext, useContext, useEffect, useState } from 'react';
import { PAGE_RATIO } from '../config';

export interface PageSize {
  vw: number;
  vh: number;
  /** Visible visualViewport height in px (reflects mobile soft keyboard). */
  vvH: number;
  /** Card size in px: full viewport cover on portrait mobile, responsive framed card elsewhere. */
  pw: number;
  ph: number;
  /** True when framed as a centered card (tablet, desktop, or landscape); false on portrait phone. */
  desktop: boolean;
  /** True for edge-to-edge full-screen portrait mobile view. */
  mobile: boolean;
  /** Bottom HUD reserved height in px. */
  hudH: number;
  /** Usable vertical height in page-width units (cqw), subtracting mobile HUD overlay. */
  availCqw: number;
  /** Normalized compactness factor in [0, 1]: 0 at >=210cqw tall, 1 at <=162cqw short viewports. */
  compact: number;
  /** On wide screens the neighbouring cards are shown either side. */
  showNeighbours: boolean;
}

const MIN_LANDSCAPE_RATIO = 1.84;
const MIN_LAPTOP_RATIO = 1.88;

function isTextInputFocused(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.activeElement;
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement
  );
}

function compactFactor(availCqw: number): number {
  return Math.min(1, Math.max(0, (210 - availCqw) / (210 - 162)));
}

function measure(): PageSize {
  const rawW = typeof window !== 'undefined' ? window.innerWidth : 390;
  const rawH = typeof window !== 'undefined' ? window.innerHeight : 844;
  const vw = Math.max(280, Math.round(rawW));
  const vh = Math.max(300, Math.round(rawH));
  const vvH = Math.max(
    260,
    Math.round(typeof window !== 'undefined' ? (window.visualViewport?.height ?? vh) : vh),
  );

  // Preserve full-screen edge-to-edge mobile view on portrait phones (including while soft keyboard is open).
  const portraitPhone = vw <= 540 && (vh >= vw * 1.15 || isTextInputFocused());
  if (portraitPhone) {
    const hudH = 54;
    const usablePx = Math.max(320, vh - hudH);
    const availCqw = (usablePx / vw) * 100;
    return {
      vw,
      vh,
      vvH,
      pw: vw,
      ph: vh,
      desktop: false,
      mobile: true,
      hudH,
      availCqw,
      compact: compactFactor(availCqw),
      showNeighbours: false,
    };
  }

  // Responsive framed card layout for tablets, laptops, desktops, and mobile landscape.
  const isShortLandscape = vh < 540;
  const hudH = isShortLandscape ? 50 : vw >= 640 ? 74 : 56;
  const padY = isShortLandscape ? 8 : Math.max(14, Math.min(28, Math.round(vh * 0.03)));
  const availH = Math.max(240, vh - hudH - padY * 2);
  const ph = Math.min(availH, 940);

  let targetRatio = PAGE_RATIO;
  if (isShortLandscape) {
    targetRatio = MIN_LANDSCAPE_RATIO;
  } else if (vw >= 900 && vh >= 620) {
    // Allow a slightly wider ratio on 720p/768p laptops so the card does not become overly narrow.
    targetRatio = Math.max(MIN_LAPTOP_RATIO, Math.min(PAGE_RATIO, ph / 355));
  }

  const maxCardW = Math.max(160, vw - (vw >= 700 ? 128 : 96));
  const pw = Math.min(Math.round(ph / targetRatio), maxCardW);
  const adjustedPh = Math.min(ph, Math.round(pw * PAGE_RATIO));
  const availCqw = (adjustedPh / Math.max(1, pw)) * 100;
  const showNeighbours = vw >= pw * 3.15 + 104;

  return {
    vw,
    vh,
    vvH,
    pw,
    ph: adjustedPh,
    desktop: true,
    mobile: false,
    hudH,
    availCqw,
    compact: compactFactor(availCqw),
    showNeighbours,
  };
}

/** Portrait mobile fills 100% of the screen; tablet, desktop, and landscape adapt responsively. */
export function usePageSize(): PageSize {
  const [size, setSize] = useState<PageSize>(measure);

  useEffect(() => {
    let raf = 0;
    const scheduleUpdate = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setSize(measure()));
    };
    scheduleUpdate();
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('orientationchange', scheduleUpdate);
    window.addEventListener('focusin', scheduleUpdate);
    window.addEventListener('focusout', scheduleUpdate);
    window.visualViewport?.addEventListener('resize', scheduleUpdate);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('orientationchange', scheduleUpdate);
      window.removeEventListener('focusin', scheduleUpdate);
      window.removeEventListener('focusout', scheduleUpdate);
      window.visualViewport?.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  return size;
}

const PageSizeContext = createContext<PageSize>(measure());

export const PageSizeProvider = PageSizeContext.Provider;

/** Reads the current stage layout metrics inside any invitation page without extra resize listeners. */
export function useStageSize(): PageSize {
  return useContext(PageSizeContext);
}

/** Linear interpolation helper for smooth non-overlapping responsive layout coordinates. */
export function lerp(full: number, compactVal: number, t: number): number {
  return full + (compactVal - full) * t;
}
