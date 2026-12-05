import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { assets } from './assets';
import GoldDefs from './components/GoldDefs';
import { emitFireworkBurst } from './components/Fireworks';
import Icon from './components/Icon';
import Starfield from './components/Starfield';
import { config, ENTRY_TURN_MS, PAGE_COUNT, TURN_MS } from './config';
import { content } from './content';
import Hud from './Hud';
import { SoundProvider, useAudio } from './hooks/useAudio';
import { usePageSize } from './hooks/usePageSize';
import { useTilt } from './hooks/useTilt';
import { pageKeys, pages } from './pages';

interface Turn {
  from: number;
  to: number;
  /** 1 = forward to next slide, -1 = back to previous slide. */
  dir: 1 | -1;
  /** Circle center in card pixel coordinates. */
  cx: number;
  cy: number;
  /** Distance from (cx, cy) to the farthest corner of the card. */
  maxR: number;
}
interface Drag {
  pointerId: number;
  x0: number;
  y0: number;
  t0: number;
  cx: number;
  cy: number;
  active: boolean;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const clamp01 = (v: number) => clamp(v, 0, 1);
const easeInOutCubic = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOutCubic = (u: number) => 1 - Math.pow(1 - u, 3);

const REDUCED =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const LABELS = content.nav.labels;

function setClipCircle(el: HTMLElement | null, value: string) {
  if (!el) return;
  el.style.clipPath = value;
  (el.style as CSSStyleDeclaration & { webkitClipPath?: string }).webkitClipPath = value;
}

/**
 * Holds the four pages and performs an expanding circular reveal slide transition.
 *
 *   swipe / drag ........ a golden-rimmed circle blooms from your touch and expands as you drag
 *   dots, arrows, keys .. programmatic circular reveal with subtle slide motion
 */
export default function PageStage() {
  const [current, setCurrent] = useState(0);
  const [opened, setOpened] = useState(false);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [interacted, setInteracted] = useState(false);
  const size = usePageSize();
  const sound = useAudio();

  const pw = Math.round(size.pw);
  const ph = Math.round(size.ph);

  const stageRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const baseLayerRef = useRef<HTMLDivElement>(null);
  const baseMotionRef = useRef<HTMLDivElement>(null);
  const baseShadeRef = useRef<HTMLDivElement>(null);
  const revealClipRef = useRef<HTMLDivElement>(null);
  const revealMotionRef = useRef<HTMLDivElement>(null);
  const entryBlurRef = useRef<HTMLDivElement>(null);
  const ringGroupRef = useRef<SVGGElement>(null);
  const ringInnerRef = useRef<SVGCircleElement>(null);

  const sizeRef = useRef({ pw, ph });
  sizeRef.current = { pw, ph };

  const progressRef = useRef(0);
  const busyRef = useRef(false);
  const animRafRef = useRef(0);
  const turnRef = useRef<Turn | null>(null);
  const currentRef = useRef(0);
  const dragRef = useRef<Drag | null>(null);

  const { chime, pageTurn, unlock } = sound;
  useTilt(bookRef);

  /** Writes one reveal position (0…1) straight to the DOM — no React re-render per animation frame. */
  const applyProgress = useCallback((p: number) => {
    progressRef.current = p;
    const t = turnRef.current;
    if (!t) return;

    if (t.from === 0) {
      const SPLIT = 0.76;
      const circleP = clamp01(p / SPLIT);
      const r = circleP * t.maxR;
      const revealP = p <= SPLIT ? 0 : clamp01((p - SPLIT) / (1 - SPLIT));
      const circleClip = `circle(${r.toFixed(2)}px at ${t.cx.toFixed(2)}px ${t.cy.toFixed(2)}px)`;

      if (entryBlurRef.current) {
        setClipCircle(entryBlurRef.current, p >= 1 ? '' : circleClip);
        entryBlurRef.current.style.opacity = (0.76 * (1 - revealP)).toFixed(3);
      }

      if (revealClipRef.current) {
        setClipCircle(revealClipRef.current, p >= 1 ? '' : circleClip);
        const fadedOpacity = 0.2 + 0.16 * circleP + 0.64 * revealP;
        revealClipRef.current.style.opacity = fadedOpacity.toFixed(3);
      }
      if (revealMotionRef.current) {
        const s = 1 + 0.028 * (1 - revealP);
        revealMotionRef.current.style.transform = `scale(${s.toFixed(4)})`;
      }
      if (baseMotionRef.current) {
        baseMotionRef.current.style.transform = '';
      }
      if (baseShadeRef.current) {
        baseShadeRef.current.style.opacity = '0';
      }

      const ringOpacity = p <= 0.005 || p >= 0.84 ? 0 : Math.sin(Math.PI * clamp01(p / 0.84)) * 0.9;
      if (ringGroupRef.current) {
        ringGroupRef.current.style.opacity = ringOpacity.toFixed(3);
      }
      if (ringInnerRef.current) ringInnerRef.current.setAttribute('r', r.toFixed(2));
      return;
    }

    const r = p * t.maxR;
    setClipCircle(revealClipRef.current, `circle(${r.toFixed(2)}px at ${t.cx.toFixed(2)}px ${t.cy.toFixed(2)}px)`);
    if (revealClipRef.current) {
      revealClipRef.current.style.opacity = '1';
    }

    if (revealMotionRef.current) {
      const slideInX = t.dir * 26 * (1 - p);
      const slideInScale = 1 + 0.035 * (1 - p);
      revealMotionRef.current.style.transform = `translate3d(${slideInX.toFixed(2)}px, 0, 0) scale(${slideInScale.toFixed(4)})`;
    }

    if (baseMotionRef.current) {
      const slideOutX = -t.dir * 16 * p;
      const slideOutScale = 1 - 0.03 * p;
      baseMotionRef.current.style.transform = `translate3d(${slideOutX.toFixed(2)}px, 0, 0) scale(${slideOutScale.toFixed(4)})`;
    }

    if (baseShadeRef.current) {
      baseShadeRef.current.style.opacity = (p * 0.48).toFixed(3);
    }

    const ringOpacity = p <= 0.005 || p >= 0.995 ? 0 : Math.sin(Math.PI * clamp01(p)) * 0.85;
    if (ringGroupRef.current) {
      ringGroupRef.current.style.opacity = ringOpacity.toFixed(3);
    }
    if (ringInnerRef.current) ringInnerRef.current.setAttribute('r', r.toFixed(2));
  }, []);

  const finish = useCallback(
    (t: Turn, completed: boolean) => {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = 0;
      busyRef.current = false;
      turnRef.current = null;
      if (completed) {
        currentRef.current = t.to;
        setCurrent(t.to);
        setInteracted(true);
        if (t.to > 0) setOpened(true);
      }
      setTurn(null);
      if (completed) chime();
    },
    [chime],
  );

  /** Eases the circular reveal to its target state (1 = fully revealed, 0 = closed back to origin). */
  const animateTo = useCallback(
    (target: 0 | 1, t: Turn, fromDrag = false) => {
      cancelAnimationFrame(animRafRef.current);
      busyRef.current = true;
      const startP = progressRef.current;
      const dist = Math.abs(target - startP);
      if (dist < 0.001) {
        applyProgress(target);
        finish(t, target === 1);
        return;
      }

      const baseMs = t.from === 0 ? ENTRY_TURN_MS : TURN_MS;
      const ms = Math.max(420, baseMs * Math.pow(dist, 0.85));
      const startTime = performance.now();

      const step = (now: number) => {
        if (turnRef.current !== t) return;
        const u = clamp01((now - startTime) / ms);
        const eased = fromDrag ? easeOutCubic(u) : easeInOutCubic(u);
        applyProgress(startP + (target - startP) * eased);
        if (u < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          finish(t, target === 1);
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [applyProgress, finish],
  );

  const go = useCallback(
    (to: number, origin?: { x: number; y: number } | 'dot') => {
      if (busyRef.current) return;
      const from = currentRef.current;
      if (to === from || to < 0 || to >= PAGE_COUNT) return;
      unlock();
      if (REDUCED) {
        currentRef.current = to;
        setCurrent(to);
        setInteracted(true);
        if (to > 0) setOpened(true);
        return;
      }
      pageTurn();
      const { pw: w, ph: h } = sizeRef.current;
      const dir: 1 | -1 = to > from ? 1 : -1;
      const cx =
        from === 0
          ? w * 0.5
          : origin === 'dot'
            ? w * (0.2 + (to / Math.max(1, PAGE_COUNT - 1)) * 0.6)
            : (origin?.x ?? (dir === 1 ? w * 0.86 : w * 0.14));
      const cy = from === 0 ? h * 0.5 : origin === 'dot' ? h * 0.88 : (origin?.y ?? h * 0.5);
      const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 2;
      const t: Turn = { from, to, dir, cx, cy, maxR };

      progressRef.current = 0;
      busyRef.current = true;
      turnRef.current = t;
      setTurn(t);
      animRafRef.current = requestAnimationFrame(() => {
        if (turnRef.current === t) animateTo(1, t, false);
      });
    },
    [animateTo, pageTurn, unlock],
  );

  const handleEnter = useCallback(() => {
    setOpened(true);
    const { pw: w, ph: h } = sizeRef.current;
    go(1, { x: w * 0.5, y: h * 0.5 });
  }, [go]);

  // Sync the reveal clip on mount and clear residual inline clip/transform once settled
  useLayoutEffect(() => {
    if (turn) {
      applyProgress(progressRef.current);
      return;
    }
    setClipCircle(baseLayerRef.current, '');
    if (baseLayerRef.current) baseLayerRef.current.style.opacity = '1';
    if (baseMotionRef.current) baseMotionRef.current.style.transform = '';
    if (baseShadeRef.current) baseShadeRef.current.style.opacity = '0';
  }, [turn, applyProgress]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      const onButton = tag === 'BUTTON';
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        go(currentRef.current + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        go(currentRef.current - 1);
      } else if ((e.key === ' ' || e.key === 'Enter') && !onButton) {
        e.preventDefault();
        go(currentRef.current + (e.shiftKey ? -1 : 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(animRafRef.current);
    };
  }, [go]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const targetEl = e.target as Element;
    if (!targetEl.closest?.('.hud-sound')) unlock();
    if (busyRef.current || dragRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (targetEl.closest?.('[data-no-drag]')) return;
    const rect = bookRef.current?.getBoundingClientRect();
    const { pw: w, ph: h } = sizeRef.current;
    const cx = clamp(rect ? e.clientX - rect.left : w * 0.5, w * 0.1, w * 0.9);
    const cy = clamp(rect ? e.clientY - rect.top : h * 0.5, h * 0.12, h * 0.88);
    dragRef.current = {
      pointerId: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      t0: performance.now(),
      cx,
      cy,
      active: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const to = currentRef.current + (dx < 0 ? 1 : -1);
      if (to < 0 || to >= PAGE_COUNT || busyRef.current) {
        dragRef.current = null;
        return;
      }
      if (REDUCED) return; // finished with a simple swipe on release
      d.active = true;
      progressRef.current = 0;
      const { pw: w, ph: h } = sizeRef.current;
      const dir: 1 | -1 = dx < 0 ? 1 : -1;
      const cx = currentRef.current === 0 ? w * 0.5 : d.cx;
      const cy = currentRef.current === 0 ? h * 0.5 : d.cy;
      const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 2;
      const t: Turn = { from: currentRef.current, to, dir, cx, cy, maxR };
      turnRef.current = t;
      busyRef.current = true;
      setTurn(t);
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {
        /* capture is a nicety */
      }
    }
    const t = turnRef.current;
    if (!t) return;
    const width = stageRef.current?.clientWidth || window.innerWidth;
    const dragSpan = Math.max(240, Math.min(width * 0.72, sizeRef.current.pw * 1.15));
    const signedDx = t.dir === 1 ? -dx : dx;
    const maxDragP = t.from === 0 ? 0.76 : 1;
    applyProgress(clamp01(signedDx / dragSpan) * maxDragP);
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.active) {
      // short swipe: reveal without following the finger
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        go(currentRef.current + (dx < 0 ? 1 : -1), { x: d.cx, y: d.cy });
      } else if (Math.hypot(dx, dy) < 10 && (e.target as Element).closest?.('.card')) {
        const rect = bookRef.current?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          const nx = clamp01((e.clientX - rect.left) / rect.width);
          const ny = clamp01((e.clientY - rect.top) / rect.height);
          sound.sparkle();
          emitFireworkBurst(nx, ny, pageKeys[currentRef.current], 0.95);
        }
      }
      return;
    }
    const t = turnRef.current;
    if (!t) return;
    const p = progressRef.current;
    const signedDx = t.dir === 1 ? -dx : dx;
    const velocity = Math.max(0, signedDx) / Math.max(1, performance.now() - d.t0);
    const complete =
      t.from === 0
        ? p > 0.22 || (velocity > 0.35 && p > 0.06)
        : p > 0.28 || (velocity > 0.38 && p > 0.08);
    pageTurn();
    animateTo(complete ? 1 : 0, t, true);
  };

  const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (d.active && turnRef.current) animateTo(0, turnRef.current, true);
  };

  const activeIndex = turn ? turn.to : current;
  const prev = current > 0 ? current - 1 : null;
  const next = current < PAGE_COUNT - 1 ? current + 1 : null;
  const PrevPage = prev !== null ? pages[prev] : null;
  const NextPage = next !== null ? pages[next] : null;

  const hudH = size.desktop ? 96 : 54;
  const fitScale = !size.desktop && ph < pw * 2.18 ? Math.max(0.72, ph / (pw * 2.18)) : 1;
  const stageStyle = {
    '--hud-h': `${hudH}px`,
    '--tilt-deg': `${config.tilt.maxDeg}deg`,
    '--page-fit': fitScale.toFixed(4),
  } as CSSProperties;
  const neighbourStyle = (side: 'left' | 'right'): CSSProperties => ({
    width: pw,
    height: ph,
    [side]: `calc(50% - ${Math.round(pw * 1.42 + 24)}px)`,
  });
  const arrowStyle = (side: 'left' | 'right'): CSSProperties => ({
    [side]: `calc(50% - ${pw / 2 + 78}px)`,
  });

  return (
    <SoundProvider value={sound}>
      <div
        ref={stageRef}
        className={size.desktop ? 'stage' : 'stage is-mobile'}
        style={stageStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerCancel}
      >
        <div className="backdrop" aria-hidden="true">
          <Starfield />
        </div>
        <GoldDefs />

        {size.showNeighbours && PrevPage && prev !== null && (
          <button
            type="button"
            data-no-drag=""
            className="neighbour neighbour-left"
            style={neighbourStyle('left')}
            onClick={() => go(prev)}
            aria-label={`Previous page: ${LABELS[prev]}`}
          >
            <PrevPage active={false} opened={opened} />
          </button>
        )}
        {size.showNeighbours && NextPage && next !== null && (
          <button
            type="button"
            data-no-drag=""
            className="neighbour neighbour-right"
            style={neighbourStyle('right')}
            onClick={() => go(next)}
            aria-label={`Next page: ${LABELS[next]}`}
          >
            <NextPage active={false} opened={opened} />
          </button>
        )}

        <div ref={bookRef} className="book" style={{ width: pw, height: ph }}>
          <div
            className="card"
            style={{ width: pw, height: ph }}
            role="region"
            aria-label={`Invitation page ${activeIndex + 1} of ${PAGE_COUNT}: ${LABELS[activeIndex]}`}
          >
            {pages.map((Page, i) => {
              const isBase = turn ? i === turn.from : i === current;
              const isReveal = turn ? i === turn.to : false;
              if (!isBase && !isReveal) return null;
              const revealZ = turn?.from === 0 ? 2 : 3;
              return (
                <div
                  key={i}
                  ref={isReveal ? revealClipRef : baseLayerRef}
                  className={isReveal ? 'slide-layer slide-reveal' : 'slide-layer slide-base'}
                  style={{ zIndex: isReveal ? revealZ : 1 }}
                  aria-hidden={turn ? !isReveal : false}
                >
                  <div ref={isReveal ? revealMotionRef : baseMotionRef} className="slide-motion">
                    <Page
                      active={turn === null}
                      settled={turn === null}
                      opened={opened}
                      onEnter={i === 0 ? handleEnter : undefined}
                    />
                  </div>
                </div>
              );
            })}

            <div ref={baseShadeRef} className="slide-shade" style={{ zIndex: 2 }} aria-hidden="true" />

            {turn?.from === 0 && (
              <div ref={entryBlurRef} className="entry-blur-veil" style={{ zIndex: 3 }} aria-hidden="true">
                <img
                  src={assets.scenes.entryGate}
                  alt=""
                  draggable={false}
                  className="entry-blur-img select-none"
                />
                <div className="entry-blur-tint" />
              </div>
            )}

            {turn && (
              <svg className="reveal-ring" viewBox={`0 0 ${pw} ${ph}`} style={{ zIndex: 4 }} aria-hidden="true">
                <g ref={ringGroupRef} style={{ opacity: 0 }}>
                  <circle
                    ref={ringInnerRef}
                    cx={turn.cx}
                    cy={turn.cy}
                    r={0}
                    fill="none"
                    stroke="rgba(251, 241, 207, 0.85)"
                    strokeWidth={2}
                  />
                </g>
              </svg>
            )}
          </div>
        </div>

        {size.desktop && !size.showNeighbours && (
          <>
            <button
              type="button"
              data-no-drag=""
              className="arrow"
              style={arrowStyle('left')}
              disabled={current === 0 || turn !== null}
              onClick={() => go(current - 1)}
              aria-label="Previous page"
            >
              <Icon name="chevron-left" size={22} tone="current" />
            </button>
            <button
              type="button"
              data-no-drag=""
              className="arrow"
              style={arrowStyle('right')}
              disabled={current === PAGE_COUNT - 1 || turn !== null}
              onClick={() => go(current + 1)}
              aria-label="Next page"
            >
              <Icon name="chevron-right" size={22} tone="current" />
            </button>
          </>
        )}

        <Hud
          current={current}
          turning={turn !== null}
          interacted={interacted}
          desktop={size.desktop}
          muted={sound.muted}
          onGo={go}
          onToggleSound={sound.toggle}
        />
      </div>
    </SoundProvider>
  );
}
