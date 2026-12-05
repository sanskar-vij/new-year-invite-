import { useEffect, useState } from 'react';
import { PAGE_RATIO } from '../config';

export interface PageSize {
  vw: number;
  vh: number;
  /** Card size in px: full viewport cover on mobile, original 1:2.22 proportions on desktop. */
  pw: number;
  ph: number;
  desktop: boolean;
  /** On wide screens the neighbouring cards are shown either side. */
  showNeighbours: boolean;
}

function measure(): PageSize {
  const vw = Math.max(280, typeof window !== 'undefined' ? window.innerWidth : 390);
  const vh = Math.max(400, typeof window !== 'undefined' ? window.innerHeight : 844);
  const desktop = vw >= 820 && vh >= 540;
  if (!desktop) {
    return { vw, vh, pw: vw, ph: vh, desktop: false, showNeighbours: false };
  }
  const hud = 96;
  const ph = Math.min(vh - hud, (vw - 12) * PAGE_RATIO, 940);
  const pw = ph / PAGE_RATIO;
  return { vw, vh, pw, ph, desktop: true, showNeighbours: vw >= pw * 3 + 96 };
}

/** Mobile fills 100% of the screen edge-to-edge; desktop keeps the centred card proportions. */
export function usePageSize(): PageSize {
  const [size, setSize] = useState<PageSize>(measure);

  useEffect(() => {
    const update = () => setSize(measure());
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  return size;
}
