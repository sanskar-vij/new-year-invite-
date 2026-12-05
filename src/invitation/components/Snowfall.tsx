import { useEffect, useRef } from 'react';
import { config } from '../config';

interface Flake {
  /** Normalized horizontal & vertical position (0..1) so window resize/rotation never clips flakes. */
  nx: number;
  ny: number;
  rNorm: number;
  vyNorm: number;
  driftNorm: number;
  a: number;
  phase: number;
  sway: number;
}

/** Flakes persist per page in normalized coordinates across transitions and screen resizes. */
const cache = new Map<string, Flake[]>();

function makeFlakeSprite(): HTMLCanvasElement {
  const s = 24;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.78)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  }
  return c;
}

function makeFlake(): Flake {
  const r = 0.7 + Math.random() * 1.6;
  return {
    nx: Math.random(),
    ny: Math.random(),
    rNorm: r / 360,
    vyNorm: (0.25 + r * 0.42) / 360,
    driftNorm: ((Math.random() - 0.5) * 0.25) / 360,
    a: 0.3 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    sway: 0.4 + Math.random() * 0.8,
  };
}

interface Props {
  /** Only the page that is on screen animates. Inactive pages draw one still frame. */
  active: boolean;
  id: string;
  count?: number;
}

/**
 * Falling snow on a HiDPI canvas using pre-baked flake sprite blits.
 * Separates backing canvas setup from `active` rAF loop so page settle never blanks the canvas.
 */
export default function Snowfall({ active, id, count = config.snow.count }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const kickRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !parent || !ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sprite = makeFlakeSprite();
    let w = 1;
    let h = 1;
    let raf = 0;
    let last = 0;
    let running = false;
    let flakes = cache.get(id);

    const draw = (dt: number, time: number) => {
      const safeH = Math.max(1, h);
      const swayNorm = 0.25 / 360;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes ?? []) {
        if (dt > 0) {
          f.ny += (f.vyNorm * w * dt) / safeH;
          f.nx += (f.driftNorm + Math.sin(time * 0.001 * f.sway + f.phase) * swayNorm) * dt;
          if (f.ny > 1.02) {
            f.ny = -0.02;
            f.nx = Math.random();
          }
          if (f.nx > 1.02) f.nx = -0.02;
          else if (f.nx < -0.02) f.nx = 1.02;
        }
        const d = f.rNorm * w * 2.4;
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprite, f.nx * w - d / 2, f.ny * h - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const nw = parent.clientWidth || rect.width;
      const nh = parent.clientHeight || rect.height;
      if (nw < 1 || nh < 1) return;
      w = nw;
      h = nh;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!flakes || flakes.length !== count) {
        flakes = Array.from({ length: count }, makeFlake);
        cache.set(id, flakes);
      }
      draw(0, 0);
    };

    const step = (t: number) => {
      if (!activeRef.current || reduced) {
        running = false;
        last = 0;
        return;
      }
      const dt = last ? Math.min(50, t - last) / 16.67 : 1;
      last = t;
      draw(dt, t);
      raf = requestAnimationFrame(step);
    };

    const kick = () => {
      if (activeRef.current && !reduced && !running) {
        running = true;
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };
    kickRef.current = kick;

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    kick();

    return () => {
      running = false;
      kickRef.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [id, count]);

  useEffect(() => {
    if (active) kickRef.current?.();
  }, [active]);

  return <canvas ref={ref} className="pointer-events-none absolute left-0 top-0 block h-full w-full" />;
}
