import { useEffect, useRef } from 'react';
import { config } from '../config';

interface Point {
  x: number;
  y: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: Point[];
  life: number;
  max: number;
  color: string;
  w: number;
  tw: number;
  /** Glitter sparks slow down gently, drift, and twinkle as soft orbs instead of streaking long tails. */
  glitter: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: Point[];
  apex: number;
  color: string;
}

interface Flash {
  x: number;
  y: number;
  life: number;
  r: number;
}

const PALETTE = ['#f8e7b3', '#ecd28a', '#ffd98a', '#f0b35a', '#ffe7a3'];
const WHITE = '#fff9eb';
const TAU = Math.PI * 2;
const FLASH_FRAMES = 10;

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
  const s = 96;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(255, 250, 232, 0.82)');
    grad.addColorStop(0.28, 'rgba(248, 224, 158, 0.42)');
    grad.addColorStop(0.68, 'rgba(232, 184, 86, 0.1)');
    grad.addColorStop(1, 'rgba(232, 184, 86, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  }
  return c;
}

function makeSparkGlowSprite(): HTMLCanvasElement {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(255, 252, 240, 1)');
    grad.addColorStop(0.22, 'rgba(255, 234, 174, 0.85)');
    grad.addColorStop(0.55, 'rgba(236, 194, 96, 0.24)');
    grad.addColorStop(1, 'rgba(236, 194, 96, 0)');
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
 * HiDPI vector + soft glow-sprite golden fireworks.
 * Clears cleanly per frame (no destination-out quantization blocks) and sleeps between bursts.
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
    const glowSprite = makeSparkGlowSprite();
    let w = 1;
    let h = 1;
    let raf = 0;
    let launchTimer = 0;
    let last = 0;
    let running = false;
    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    const flashes: Flash[] = [];
    const { minInterval, maxInterval, maxSparks } = config.fireworks;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      w = Math.max(1, parent.clientWidth || rect.width);
      h = Math.max(1, parent.clientHeight || rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const kick = () => {
      if (!running) {
        running = true;
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };

    const burstAt = (bx: number, by: number, color: string, scale = 1) => {
      const s = w / 360;
      const count = Math.round((46 + Math.random() * 16) * intensity * scale);
      for (let i = 0; i < count && sparks.length < maxSparks; i++) {
        const a = (i / count) * TAU + (Math.random() - 0.5) * 0.55;
        const speed = (0.7 + Math.random() ** 1.8 * 2.55) * s * Math.min(1.2, scale);
        const glitter = Math.random() < 0.34;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          trail: [{ x: bx, y: by }],
          life: 0,
          max: glitter ? 64 + Math.random() * 48 : 42 + Math.random() * 34,
          color: glitter || Math.random() < 0.22 ? WHITE : color,
          w: (glitter ? 1.15 : 1.45) * s,
          tw: Math.random() * TAU,
          glitter,
        });
      }
      flashes.push({ x: bx, y: by, life: 0, r: 30 * s * scale });
      kick();
    };

    const scheduleNext = (delay?: number) => {
      window.clearTimeout(launchTimer);
      const wait = delay ?? minInterval + Math.random() * (maxInterval - minInterval);
      launchTimer = window.setTimeout(() => {
        if (rockets.length < 2) {
          const s = w / 360;
          const x = w * (0.16 + Math.random() * 0.68);
          const y0 = h + 6;
          rockets.push({
            x,
            y: y0,
            vx: (Math.random() - 0.5) * 0.45 * s,
            vy: -(12.2 + Math.random() * 2) * s,
            trail: [{ x, y: y0 }],
            apex: h * (0.06 + Math.random() * 0.16),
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
      const dt = last ? Math.min(48, t - last) / 16.67 : 1;
      const s = w / 360;
      last = t;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.115 * s * dt;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        for (let j = 1; j < r.trail.length; j++) {
          const frac = j / r.trail.length;
          ctx.globalAlpha = frac * 0.72;
          ctx.strokeStyle = '#ffefc2';
          ctx.lineWidth = (0.4 + frac * 1.45) * s;
          ctx.beginPath();
          ctx.moveTo(r.trail[j - 1].x, r.trail[j - 1].y);
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
          ctx.stroke();
        }

        const headR = 4.6 * s;
        ctx.globalAlpha = 0.9;
        ctx.drawImage(glowSprite, r.x - headR, r.y - headR, headR * 2, headR * 2);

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
        const radius = f.r * (0.45 + 0.55 * (1 - k));
        ctx.globalAlpha = k * 0.82;
        ctx.drawImage(flashSprite, f.x - radius, f.y - radius, radius * 2, radius * 2);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.max) {
          sparks.splice(i, 1);
          continue;
        }
        const drag = Math.pow(p.glitter ? 0.942 : 0.962, dt);
        p.vx *= drag;
        p.vy = p.vy * drag + (p.glitter ? 0.032 : 0.048) * s * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.trail.push({ x: p.x, y: p.y });
        const maxTrail = p.glitter ? 4 : 6;
        if (p.trail.length > maxTrail) p.trail.shift();

        const k = 1 - p.life / p.max;
        const twinkle = p.glitter
          ? 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(p.tw + p.life * 0.72), 2)
          : p.life > p.max * 0.55
            ? 0.65 + 0.35 * Math.sin(p.tw + p.life * 0.55)
            : 1;
        const alpha = k * twinkle;

        if (p.trail.length >= 2) {
          ctx.strokeStyle = p.color;
          for (let j = 1; j < p.trail.length; j++) {
            const frac = j / (p.trail.length - 1);
            ctx.globalAlpha = alpha * frac * (p.glitter ? 0.45 : 0.78);
            ctx.lineWidth = p.w * (0.25 + 0.75 * frac) * (0.45 + 0.55 * k);
            ctx.beginPath();
            ctx.moveTo(p.trail[j - 1].x, p.trail[j - 1].y);
            ctx.lineTo(p.trail[j].x, p.trail[j].y);
            ctx.stroke();
          }
        }

        // Smooth radial glow orb instead of rectangular fillRect pixels
        const orbR = p.w * (p.glitter ? 2.5 : 2.15) * (0.65 + 0.4 * k);
        ctx.globalAlpha = alpha * (p.glitter ? 0.95 : 0.85);
        ctx.drawImage(glowSprite, p.x - orbR, p.y - orbR, orbR * 2, orbR * 2);

        // Delicate cross-glint on bright glitter peaks
        if (p.glitter && twinkle > 0.78 && k > 0.2) {
          const arm = orbR * 1.15;
          ctx.globalAlpha = alpha * 0.65;
          ctx.strokeStyle = WHITE;
          ctx.lineWidth = Math.max(0.6, 0.55 * s);
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (rockets.length === 0 && flashes.length === 0 && sparks.length === 0) {
        running = false;
        return;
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
