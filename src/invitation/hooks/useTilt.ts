import { useEffect, useRef, type RefObject } from 'react';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Drives two CSS variables (--tilt-x / --tilt-y, range -1…1) on the given element.
 * Mouse position on desktop, device tilt on phones. Freezing `paused` during pointer drag / circle reveal
 * avoids mid-transition 3D plane splits without snapping tilt back to zero.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, enabled = true, paused = false): void {
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let raf = 0;
    let running = false;
    let baseBeta: number | null = null;

    const tick = () => {
      if (pausedRef.current) {
        running = false;
        return;
      }
      pos.x += (target.x - pos.x) * 0.08;
      pos.y += (target.y - pos.y) * 0.08;
      el.style.setProperty('--tilt-x', pos.x.toFixed(4));
      el.style.setProperty('--tilt-y', pos.y.toFixed(4));
      if (Math.abs(target.x - pos.x) > 0.002 || Math.abs(target.y - pos.y) > 0.002) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };
    const kick = () => {
      if (pausedRef.current) return;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (pausedRef.current || e.pointerType !== 'mouse') return;
      target.x = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1);
      target.y = clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1);
      kick();
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (pausedRef.current || e.gamma == null || e.beta == null) return;
      if (baseBeta === null) baseBeta = e.beta;
      target.x = clamp(e.gamma / 26, -1, 1);
      target.y = clamp((e.beta - baseBeta) / 24, -1, 1);
      kick();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('deviceorientation', onOrient);
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
    };
  }, [ref, enabled]);
}
