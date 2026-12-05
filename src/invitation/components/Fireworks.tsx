import { useEffect, useRef } from 'react';
import { config } from '../config';

interface Spark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  w: number;
  tw: number;
  /** Glitter sparks slow down, drift down and twinkle instead of streaking. */
  glitter: boolean;
}
interface Rocket {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  apex: number;
  color: string;
}
interface Flash {
  x: number;
  y: number;
  life: number;
  r: number;
}

const PALETTE = ['#f8e7b3', '#ecd28a', '#ffd98a', '#f0b35a'];
const WHITE = '#fff8e6';
const TAU = Math.PI * 2;
const FLASH_FRAMES = 9;

interface Props {
  /** Only the page that is on screen animates. */
  active: boolean;
  /** Sparks per burst, 1 = default. */
  intensity?: number;
  /** Optional key used to route interactive tap bursts to the active page. */
  pageKey?: string;
}

interface BurstDetail {
  nx: number;
  ny: number;
  pageKey?: string;
  scale?: number;
}

function makeFlashSprite(): HTMLCanvasElement {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(255, 244, 214, 0.72)');
    grad.addColorStop(1, 'rgba(255, 244, 214, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  }
  return c;
}

/** Fires an interactive golden firework burst at normalized card coordinates (0..1, 0..1). */
export function emitFireworkBurst(nx: number, ny: number, pageKey?: string, scale = 1) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<BurstDetail>('invitation:burst', { detail: { nx, ny, pageKey, scale } }));
}

/** Fires three staggered celebratory bursts across the sky. */
export function emitGrandFinale(pageKey?: string) {
  emitFireworkBurst(0.28, 0.24, pageKey, 1.05);
  window.setTimeout(() => emitFireworkBurst(0.72, 0.2, pageKey, 1.1), 180);
  window.setTimeout(() => emitFireworkBurst(0.5, 0.14, pageKey, 1.15), 360);
}

/**
 * Golden fireworks on a transparent canvas — sleeps between bursts so zero GPU frames
 * are wasted when the sky is calm.
 */
export default function Fireworks({ active, intensity = 1, pageKey }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!active || !canvas || !parent || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const flashSprite = makeFlashSprite();
    let w = 1;
    let h = 1;
    let raf = 0;
    let launchTimer = 0;
    let last = 0;
    let idleTicks = 0;
    let running = false;
    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    const flashes: Flash[] = [];
    const { minInterval, maxInterval, maxSparks } = config.fireworks;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      w = Math.max(1, parent.clientWidth || rect.width);
      h = Math.max(1, parent.clientHeight || rect.height);
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    const kick = () => {
      idleTicks = 0;
      if (!running) {
        running = true;
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };

    const burstAt = (bx: number, by: number, color: string, scale = 1) => {
      const s = w / 360;
      const count = Math.round((48 + Math.random() * 18) * intensity * scale);
      for (let i = 0; i < count && sparks.length < maxSparks; i++) {
        const a = (i / count) * TAU + (Math.random() - 0.5) * 0.7;
        const sp = (0.6 + Math.random() ** 2 * 2.6) * s * Math.min(1.2, scale);
        const glitter = Math.random() < 0.3;
        sparks.push({
          x: bx,
          y: by,
          px: bx,
          py: by,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          max: glitter ? 62 + Math.random() * 52 : 38 + Math.random() * 34,
          color: glitter || Math.random() < 0.2 ? WHITE : color,
          w: (glitter ? 1.1 : 1.6) * s,
          tw: Math.random() * TAU,
          glitter,
        });
      }
      flashes.push({ x: bx, y: by, life: 0, r: 28 * s * scale });
      kick();
    };

    const scheduleNext = (delay?: number) => {
      window.clearTimeout(launchTimer);
      const wait = delay ?? minInterval + Math.random() * (maxInterval - minInterval);
      launchTimer = window.setTimeout(() => {
        if (rockets.length < 2) {
          const s = w / 360;
          const x = w * (0.14 + Math.random() * 0.72);
          rockets.push({
            x,
            y: h + 6,
            px: x,
            py: h + 6,
            vx: (Math.random() - 0.5) * 0.5 * s,
            vy: -(12.5 + Math.random() * 2) * s,
            apex: h * (0.04 + Math.random() * 0.17),
            color: PALETTE[(Math.random() * PALETTE.length) | 0],
          });
          kick();
        }
        scheduleNext();
      }, wait);
    };

    const onBurst = (e: Event) => {
      const detail = (e as CustomEvent<BurstDetail>).detail;
      if (!detail) return;
      if (detail.pageKey && pageKey && detail.pageKey !== pageKey) return;
      const color = PALETTE[(Math.random() * PALETTE.length) | 0];
      burstAt(detail.nx * w, detail.ny * h, color, detail.scale ?? 0.95);
    };

    const step = (t: number) => {
      const dt = last ? Math.min(50, t - last) / 16.67 : 1;
      const s = w / 360;
      last = t;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.115 * s * dt;
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = '#fff1c9';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.moveTo(r.px, r.py + 9 * s);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        if (r.y <= r.apex || r.vy >= -0.6 * s) {
          burstAt(r.x, r.y, r.color, 1);
          rockets.splice(i, 1);
        }
      }

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life += dt;
        if (f.life > FLASH_FRAMES) {
          flashes.splice(i, 1);
          continue;
        }
        const k = 1 - f.life / FLASH_FRAMES;
        const radius = f.r * (0.5 + 0.5 * (1 - k));
        ctx.globalAlpha = k * 0.85;
        ctx.drawImage(flashSprite, f.x - radius, f.y - radius, radius * 2, radius * 2);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.max) {
          sparks.splice(i, 1);
          continue;
        }
        p.px = p.x;
        p.py = p.y;
        const drag = p.glitter ? 0.94 : 0.96;
        p.vx *= drag;
        p.vy = p.vy * drag + (p.glitter ? 0.035 : 0.05) * s * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = 1 - p.life / p.max;
        const flicker = p.glitter
          ? Math.sin(p.tw + p.life * 0.9) > 0
            ? 1
            : 0.15
          : p.life > p.max * 0.5
            ? 0.6 + 0.4 * Math.sin(p.tw + p.life * 0.7)
            : 1;
        ctx.globalAlpha = k * flicker;
        if (p.glitter) {
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x - p.w, p.y - p.w, p.w * 2, p.w * 2);
        } else {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.w * (0.4 + 0.6 * k);
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      if (rockets.length === 0 && flashes.length === 0 && sparks.length === 0) {
        idleTicks++;
        if (idleTicks > 18) {
          ctx.clearRect(0, 0, w, h);
          running = false;
          return;
        }
      }
      raf = requestAnimationFrame(step);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    window.addEventListener('invitation:burst', onBurst);
    scheduleNext(260 + Math.random() * 300);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(launchTimer);
      ro.disconnect();
      window.removeEventListener('invitation:burst', onBurst);
    };
  }, [active, intensity, pageKey]);

  return <canvas ref={ref} className="pointer-events-none absolute left-0 top-0 block h-full w-full" />;
}
