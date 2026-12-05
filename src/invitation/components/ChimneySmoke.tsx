import { useEffect, useRef } from 'react';

interface Props {
  /** Horizontal center of the chimney mouth, in page-width units (cqw). */
  x: number;
  /** Vertical position of the chimney mouth, in page-width units (cqw). */
  y: number;
  /** Scale factor matching the cabin's size in the scene. */
  scale?: number;
  /** Only animates while the page is on screen. */
  active?: boolean;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r0: number;
  r1: number;
  age: number;
  maxAge: number;
  alpha: number;
  phase: number;
  freq: number;
}

function makeSmokeSprite(): HTMLCanvasElement {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(235, 243, 255, 0.92)');
    grad.addColorStop(0.42, 'rgba(214, 228, 248, 0.45)');
    grad.addColorStop(1, 'rgba(195, 212, 238, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  }
  return c;
}

function createPuff(ox: number, oy: number, u: number, prewarm = false): SmokePuff {
  const maxAge = 120 + Math.random() * 55;
  return {
    x: ox + (Math.random() - 0.5) * 1.4 * u,
    y: oy + (Math.random() - 0.5) * 0.6 * u,
    vx: (0.06 + Math.random() * 0.09) * u,
    vy: -(0.28 + Math.random() * 0.14) * u,
    r0: (1.5 + Math.random() * 0.7) * u,
    r1: (6.2 + Math.random() * 2.8) * u,
    age: prewarm ? Math.random() * maxAge : 0,
    maxAge,
    alpha: 0.36 + Math.random() * 0.16,
    phase: Math.random() * Math.PI * 2,
    freq: 0.035 + Math.random() * 0.025,
  };
}

/**
 * Volumetric rising chimney smoke rendered via pre-baked sprite blits on a 2D canvas.
 * Keeps its canvas backing alive when `active` toggles so page reveals settle without a 1-frame flash.
 */
export default function ChimneySmoke({ x, y, scale = 1, active = true }: Props) {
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

    const sprite = makeSmokeSprite();
    let w = 1;
    let h = 1;
    let raf = 0;
    let last = 0;
    let running = false;
    let puffs: SmokePuff[] = [];

    const advance = (dt: number) => {
      const u = (w / 100) * scale;
      const ox = (w / 100) * x;
      const oy = (w / 100) * y;
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          puffs[i] = createPuff(ox, oy, u, false);
          continue;
        }
        const k = p.age / p.maxAge;
        const sway = Math.sin(p.age * p.freq + p.phase) * 0.13 * u;
        p.x += (p.vx * (0.6 + k * 0.9) + sway) * dt;
        p.y += p.vy * (1 - k * 0.22) * dt;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of puffs) {
        const k = Math.min(1, Math.max(0, p.age / p.maxAge));
        const fadeIn = Math.min(1, k / 0.12);
        const fadeOut = Math.pow(1 - k, 1.35);
        const a = p.alpha * fadeIn * fadeOut;
        if (a <= 0.005) continue;

        const r = p.r0 + (p.r1 - p.r0) * Math.pow(k, 0.78);
        ctx.globalAlpha = a;
        ctx.drawImage(sprite, p.x - r, p.y - r, r * 2, r * 2);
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
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const u = (w / 100) * scale;
      const ox = (w / 100) * x;
      const oy = (w / 100) * y;
      puffs = Array.from({ length: 20 }, () => createPuff(ox, oy, u, true));
      for (let i = 0; i < 60; i++) advance(1);
      draw();
    };

    const step = (t: number) => {
      if (!activeRef.current || reduced) {
        running = false;
        last = 0;
        return;
      }
      if (last && t - last < 28) {
        raf = requestAnimationFrame(step);
        return;
      }
      const dt = last ? Math.min(48, t - last) / 16.67 : 1;
      last = t;
      advance(dt);
      draw();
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
  }, [x, y, scale]);

  useEffect(() => {
    if (active) kickRef.current?.();
  }, [active]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 block h-full w-full" />;
}
