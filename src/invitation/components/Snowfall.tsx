import { useEffect, useRef } from 'react';
import { config } from '../config';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  a: number;
  phase: number;
  sway: number;
}

/** Flakes persist per page, so a page that flips into view continues falling exactly where it stopped. */
const cache = new Map<string, Flake[]>();

function makeFlakeSprite(): HTMLCanvasElement {
  const s = 16;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.8)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  }
  return c;
}

function makeFlake(w: number, h: number, s: number): Flake {
  const r = 0.7 + Math.random() * 1.7;
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    r: r * s,
    vy: (0.25 + r * 0.42) * s,
    drift: (Math.random() - 0.5) * 0.25 * s,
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

/** Falling snow on a canvas using pre-baked flake sprite blits. */
export default function Snowfall({ active, id, count = config.snow.count }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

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
    let flakes = cache.get(id);

    const draw = (dt: number, time: number) => {
      const s = w / 360;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes ?? []) {
        if (dt > 0) {
          f.y += f.vy * dt;
          f.x += (f.drift + Math.sin(time * 0.001 * f.sway + f.phase) * 0.25 * s) * dt;
          if (f.y > h + 4) {
            f.y = -4;
            f.x = Math.random() * w;
          }
          if (f.x > w + 4) f.x = -4;
          else if (f.x < -4) f.x = w + 4;
        }
        const d = f.r * 2.4;
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprite, f.x - d / 2, f.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      w = Math.max(1, parent.clientWidth || rect.width);
      h = Math.max(1, parent.clientHeight || rect.height);
      const s = w / 360;
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (!flakes || flakes.length !== count) {
        flakes = Array.from({ length: count }, () => makeFlake(w, h, s));
        cache.set(id, flakes);
      }
      draw(0, 0);
    };

    const step = (t: number) => {
      const dt = last ? Math.min(50, t - last) / 16.67 : 1;
      last = t;
      draw(dt, t);
      raf = requestAnimationFrame(step);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    if (active && !reduced) raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [active, id, count]);

  return <canvas ref={ref} className="pointer-events-none absolute left-0 top-0 block h-full w-full" />;
}
