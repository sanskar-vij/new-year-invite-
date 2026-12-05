import { useEffect, useRef } from 'react';
import { assets } from '../assets';

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
  maxAge: number;
  alpha: number;
  phase: number;
  freq: number;
  hot: boolean;
}

interface Props {
  /** Height of the bonfire scene container in page-width units (cqw). */
  height: number;
  /** Only runs animation frames while the page is on screen. */
  active: boolean;
}

function makeEmberSprite(hot: boolean): HTMLCanvasElement {
  const s = 32;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    if (hot) {
      grad.addColorStop(0, 'rgba(255, 250, 224, 1)');
      grad.addColorStop(0.28, 'rgba(255, 206, 102, 0.92)');
      grad.addColorStop(0.65, 'rgba(255, 128, 38, 0.35)');
      grad.addColorStop(1, 'rgba(255, 96, 20, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 224, 148, 0.96)');
      grad.addColorStop(0.35, 'rgba(255, 145, 52, 0.78)');
      grad.addColorStop(0.7, 'rgba(224, 82, 22, 0.25)');
      grad.addColorStop(1, 'rgba(200, 60, 10, 0)');
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  }
  return c;
}

function spawnEmber(w: number, h: number, prewarm = false): Ember {
  const u = w / 100;
  const ox = 50.6 * u;
  const oy = h - 14.5 * u;
  const maxAge = 68 + Math.random() * 68;
  return {
    x: ox + (Math.random() - 0.5) * 14 * u,
    y: oy + (Math.random() - 0.5) * 7 * u,
    vx: (Math.random() - 0.5) * 0.22 * u,
    vy: -(0.38 + Math.random() * 0.42) * u,
    r: (0.7 + Math.random() * 1.15) * u,
    age: prewarm ? Math.random() * maxAge : 0,
    maxAge,
    alpha: 0.65 + Math.random() * 0.35,
    phase: Math.random() * Math.PI * 2,
    freq: 0.08 + Math.random() * 0.07,
    hot: Math.random() < 0.52,
  };
}

const FLAME_MASK =
  'radial-gradient(24cqw 26cqw at 50.6% calc(100% - 21cqw), #000 0%, rgba(0,0,0,0.68) 46%, rgba(0,0,0,0) 100%)';

/**
 * Animates the bonfire on CelebrationsPage cleanly in place:
 *   1. Masked screen-blend duplicate of the actual flame pixels licking upward softly
 *   2. Warm pulsing ambient firelight bouncing onto the logs & snow
 *   3. HiDPI 2D canvas of rising glowing fire embers drifting into the sky
 */
export default function BonfireEffect({ height, active }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const kickRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const hotSprite = makeEmberSprite(true);
    const warmSprite = makeEmberSprite(false);
    let w = 1;
    let h = 1;
    let raf = 0;
    let last = 0;
    let running = false;
    let embers: Ember[] = [];

    const advance = (dt: number) => {
      const u = w / 100;
      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          embers[i] = spawnEmber(w, h, false);
          continue;
        }
        const k = p.age / p.maxAge;
        const sway = Math.sin(p.age * p.freq + p.phase) * 0.2 * u;
        p.x += (p.vx * (1 - k * 0.3) + sway) * dt;
        p.y += p.vy * (0.85 + k * 0.35) * dt;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of embers) {
        const k = Math.min(1, Math.max(0, p.age / p.maxAge));
        const fadeIn = Math.min(1, k / 0.14);
        const fadeOut = Math.pow(1 - k, 1.25);
        const flicker = 0.55 + 0.45 * Math.sin(p.age * 0.32 + p.phase);
        const a = p.alpha * fadeIn * fadeOut * flicker;
        if (a <= 0.01) continue;

        const r = p.r * (1.15 - k * 0.45);
        ctx.globalAlpha = a;
        ctx.drawImage(p.hot ? hotSprite : warmSprite, p.x - r, p.y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nw = canvas.clientWidth || rect.width;
      const nh = canvas.clientHeight || rect.height;
      if (nw < 1 || nh < 1) return;
      w = nw;
      h = nh;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      embers = Array.from({ length: 24 }, () => spawnEmber(w, h, true));
      for (let i = 0; i < 40; i++) advance(1);
      draw();
    };

    const step = (t: number) => {
      if (!activeRef.current || reduced) {
        running = false;
        last = 0;
        return;
      }
      if (last && t - last < 24) {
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
    ro.observe(canvas);
    kick();

    return () => {
      running = false;
      kickRef.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [height]);

  useEffect(() => {
    if (active) kickRef.current?.();
  }, [active]);

  return (
    <>
      {/* Screen-blended masked copy of the actual bonfire flames so fire tongues lick & dance smoothly */}
      <img
        src={assets.scenes.bonfire}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="glow-screen fire-flame-dance pointer-events-none absolute inset-0 h-full w-full select-none"
        style={{
          objectFit: 'cover',
          objectPosition: 'center bottom',
          transformOrigin: '50.6% calc(100% - 14cqw)',
          WebkitMaskImage: FLAME_MASK,
          maskImage: FLAME_MASK,
        }}
      />
      {/* Warm firelight glow pulsing onto surrounding logs & snow */}
      <span
        aria-hidden="true"
        className="glow-screen fire-snow-glow pointer-events-none absolute -translate-x-1/2 rounded-full"
        style={{
          left: '50.6%',
          bottom: '-2cqw',
          width: '62cqw',
          height: '36cqw',
        }}
      />
      {/* Canvas embers rising from the campfire into the snowy sky */}
      <canvas
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 bottom-0 block w-full"
        style={{ height: `${height + 26}cqw` }}
      />
    </>
  );
}
