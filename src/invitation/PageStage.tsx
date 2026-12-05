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
import { PageSizeProvider, usePageSize } from './hooks/usePageSize';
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
  anchorX: number;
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
 * Holds the five invitation pages and drives the expanding circular portal transition.
 *
 * Pre-renders adjacent pages in standby slots and drives drag tracking through a damped rAF loop,
 * so slow pointer drags expand smoothly from 0px without mount hitches, edge gaps, or ring desync.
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
  const baseShadeRef = useRef<HTMLDivElement>(null);
  const revealClipRef = useRef<HTMLDivElement>(null);
  const entryBlurRef = useRef<HTMLDivElement>(null);
  const ringGroupRef = useRef<SVGGElement>(null);
  const ringHaloRef = useRef<SVGCircleElement>(null);
  const ringCoreRef = useRef<SVGCircleElement>(null);

  const sizeRef = useRef({ pw, ph });
  sizeRef.current = { pw, ph };

  const progressRef = useRef(0);
  const dragTargetPRef = useRef(0);
  const busyRef = useRef(false);
  const animRafRef = useRef(0);
  const dragRafRef = useRef(0);
  const turnRef = useRef<Turn | null>(null);
  const currentRef = useRef(0);
  const dragRef = useRef<Drag | null>(null);

  const { chime, pageTurn, unlock } = sound;
  useTilt(bookRef, true, turn !== null);

  /** Applies one normalized reveal progress (0…1) to the clip portal and synced dual-stroke ring. */
  const applyProgress = useCallback((p: number) => {
    progressRef.current = p;
    const t = turnRef.current;
    if (!t) return;

    if (t.from === 0) {
      const SPLIT = 0.76;
      const circleP = clamp01(p / SPLIT);
      const r = circleP * t.maxR;
      const revealP = p <= SPLIT ? 0 : clamp01((p - SPLIT) / (1 - SPLIT));
      const clip = `circle(${r.toFixed(2)}px at ${t.cx.toFixed(2)}px ${t.cy.toFixed(2)}px)`;

      setClipCircle(revealClipRef.current, clip);
      if (entryBlurRef.current) {
        entryBlurRef.current.style.opacity = (0.9 * (1 - revealP)).toFixed(3);
      }
      if (baseShadeRef.current) {
        baseShadeRef.current.style.opacity = '0';
      }

      const ringOpacity = r < 1 || p >= 0.84 ? 0 : Math.sin(Math.PI * clamp01(p / 0.84)) * 0.92;
      if (ringGroupRef.current) ringGroupRef.current.style.opacity = ringOpacity.toFixed(3);
      const rStr = r.toFixed(2);
      if (ringHaloRef.current) ringHaloRef.current.setAttribute('r', rStr);
      if (ringCoreRef.current) ringCoreRef.current.setAttribute('r', rStr);
      return;
    }

    const r = p * t.maxR;
    const clip = `circle(${r.toFixed(2)}px at ${t.cx.toFixed(2)}px ${t.cy.toFixed(2)}px)`;
    setClipCircle(revealClipRef.current, clip);
    if (baseShadeRef.current) {
      baseShadeRef.current.style.opacity = (p * 0.34).toFixed(3);
    }

    const ringOpacity = r < 1 ? 0 : Math.sin(Math.PI * clamp01(p)) * 0.9;
    if (ringGroupRef.current) ringGroupRef.current.style.opacity = ringOpacity.toFixed(3);
    const rStr = r.toFixed(2);
    if (ringHaloRef.current) ringHaloRef.current.setAttribute('r', rStr);
    if (ringCoreRef.current) ringCoreRef.current.setAttribute('r', rStr);
  }, []);

  const stopDragLoop = useCallback(() => {
    cancelAnimationFrame(dragRafRef.current);
    dragRafRef.current = 0;
  }, []);

  const finish = useCallback(
    (t: Turn, completed: boolean) => {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = 0;
      stopDragLoop();
      busyRef.current = false;
      turnRef.current = null;
      if (!completed) {
        setClipCircle(revealClipRef.current, '');
      }
      if (completed) {
        currentRef.current = t.to;
        setCurrent(t.to);
        setInteracted(true);
        if (t.to > 0) setOpened(true);
      }
      setTurn(null);
      if (completed && !document.hidden) chime();
    },
    [chime, stopDragLoop],
  );

  /** Smoothly eases the portal radius to its resting target (1 = open, 0 = closed). */
  const animateTo = useCallback(
    (target: 0 | 1, t: Turn, fromDrag = false) => {
      cancelAnimationFrame(animRafRef.current);
      stopDragLoop();
      busyRef.current = true;
      const startP = progressRef.current;
      const dist = Math.abs(target - startP);
      if (dist < 0.001) {
        applyProgress(target);
        finish(t, target === 1);
        return;
      }

      const baseMs = t.from === 0 ? ENTRY_TURN_MS : TURN_MS;
      const minMs = target === 0 ? 160 : 340;
      const ms = Math.max(minMs, baseMs * Math.pow(dist, 0.85));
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
    [applyProgress, finish, stopDragLoop],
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
      dragTargetPRef.current = 0;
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

  // Synchronously initialize reveal clip or clean up settled layer before paint
  useLayoutEffect(() => {
    if (turn) {
      applyProgress(progressRef.current);
      return;
    }
    setClipCircle(baseLayerRef.current, '');
    if (baseShadeRef.current) baseShadeRef.current.style.opacity = '0';
  }, [turn, applyProgress]);

  // Pre-decode active bitmaps once so circle dragging never decodes a background mid-gesture
  useEffect(() => {
    const urls = [
      ...Object.values(assets.scenes),
      assets.lighting.stringLights,
      ...Object.values(assets.ornaments),
      ...Object.values(assets.architecture),
      ...Object.values(assets.textures),
    ];
    for (const src of urls) {
      const img = new Image();
      img.src = src;
      void img.decode?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      const onInteractive = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY';
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        go(currentRef.current + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        go(currentRef.current - 1);
      } else if ((e.key === ' ' || e.key === 'Enter') && !onInteractive) {
        e.preventDefault();
        go(currentRef.current + (e.shiftKey ? -1 : 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(animRafRef.current);
      cancelAnimationFrame(dragRafRef.current);
    };
  }, [go]);

  /** Runs a gentle 60/120fps damped follower while the pointer drags slowly, eliminating step-jitter. */
  const startDragLoop = useCallback(() => {
    if (dragRafRef.current) return;
    let lastTime = 0;
    const step = (now: number) => {
      if (!dragRef.current?.active || !turnRef.current) {
        dragRafRef.current = 0;
        return;
      }
      const dt = lastTime ? Math.min(48, now - lastTime) / 16.67 : 1;
      lastTime = now;
      const target = dragTargetPRef.current;
      const curr = progressRef.current;
      const diff = target - curr;
      if (Math.abs(diff) <= 0.0004) {
        if (curr !== target) applyProgress(target);
        dragRafRef.current = 0;
        return;
      }
      const alpha = 1 - Math.pow(0.62, dt);
      applyProgress(curr + diff * alpha);
      dragRafRef.current = requestAnimationFrame(step);
    };
    dragRafRef.current = requestAnimationFrame(step);
  }, [applyProgress]);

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
      anchorX: e.clientX,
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
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const to = currentRef.current + (dx < 0 ? 1 : -1);
      if (to < 0 || to >= PAGE_COUNT || busyRef.current) {
        dragRef.current = null;
        return;
      }
      if (REDUCED) return;
      d.active = true;
      d.anchorX = e.clientX;
      progressRef.current = 0;
      dragTargetPRef.current = 0;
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
      return;
    }
    const t = turnRef.current;
    if (!t) return;
    const width = stageRef.current?.clientWidth || window.innerWidth;
    const dragSpan = Math.max(240, Math.min(width * 0.72, sizeRef.current.pw * 1.15));
    const netDx = e.clientX - d.anchorX;
    const signedDx = t.dir === 1 ? -netDx : netDx;
    const maxDragP = t.from === 0 ? 0.76 : 1;
    dragTargetPRef.current = clamp01(signedDx / dragSpan) * maxDragP;
    startDragLoop();
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    stopDragLoop();
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.active) {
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
    const p = Math.max(progressRef.current, dragTargetPRef.current);
    const netDx = e.clientX - d.anchorX;
    const signedDx = t.dir === 1 ? -netDx : netDx;
    const velocity = Math.max(0, signedDx) / Math.max(1, performance.now() - d.t0);
    const complete =
      t.from === 0
        ? p > 0.2 || (velocity > 0.32 && p > 0.05)
        : p > 0.25 || (velocity > 0.35 && p > 0.06);
    pageTurn();
    animateTo(complete ? 1 : 0, t, true);
  };

  const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    stopDragLoop();
    if (d.active && turnRef.current) animateTo(0, turnRef.current, true);
  };

  const activeIndex = turn ? turn.to : current;
  const prev = current > 0 ? current - 1 : null;
  const next = current < PAGE_COUNT - 1 ? current + 1 : null;
  const PrevPage = prev !== null ? pages[prev] : null;
  const NextPage = next !== null ? pages[next] : null;

  const hudH = size.hudH;
  const stageStyle = {
    '--hud-h': `${hudH}px`,
    '--vv-h': `${size.vvH}px`,
    '--tilt-deg': `${config.tilt.maxDeg}deg`,
  } as CSSProperties;
  const neighbourStyle = (side: 'left' | 'right'): CSSProperties => ({
    width: pw,
    height: ph,
    [side]: `calc(50% - ${Math.round(pw * 1.54 + 28)}px)`,
  });
  const arrowStyle = (side: 'left' | 'right'): CSSProperties => ({
    [side]: `${Math.max(10, Math.round(size.vw / 2 - pw / 2 - 68))}px`,
  });

  return (
    <PageSizeProvider value={size}>
      <SoundProvider value={sound}>
        <div
          ref={stageRef}
          className={size.mobile ? 'stage is-mobile' : 'stage'}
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
              <div inert className="pointer-events-none h-full w-full">
                <PrevPage active={false} settled={false} opened={opened} />
              </div>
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
              <div inert className="pointer-events-none h-full w-full">
                <NextPage active={false} settled={false} opened={opened} />
              </div>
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
                const isAdjacent = Math.abs(i - current) <= 1;
                if (!isBase && !isReveal && !isAdjacent) return null;

                const roleClass = isReveal
                  ? 'slide-layer slide-reveal'
                  : isBase
                    ? 'slide-layer slide-base'
                    : 'slide-layer slide-standby';

                const slotStyle: CSSProperties = isReveal
                  ? {
                      zIndex: 3,
                      visibility: 'visible',
                      clipPath: 'circle(0px at 50% 50%)',
                    }
                  : isBase
                    ? { zIndex: 1, visibility: 'visible' }
                    : { zIndex: 0, visibility: 'hidden', pointerEvents: 'none' };

                return (
                  <div
                    key={i}
                    ref={isReveal ? revealClipRef : isBase ? baseLayerRef : undefined}
                    className={roleClass}
                    style={slotStyle}
                    inert={!isBase && !isReveal ? true : undefined}
                    aria-hidden={!isBase && !isReveal ? true : turn ? !isReveal : false}
                  >
                    <Page
                      active={isBase}
                      settled={isBase && turn === null}
                      opened={opened}
                      onEnter={i === 0 ? handleEnter : undefined}
                    />
                    {isReveal && turn?.from === 0 && (
                      <div ref={entryBlurRef} className="entry-blur-veil" aria-hidden="true">
                        <img
                          src={assets.scenes.entryGate}
                          alt=""
                          draggable={false}
                          className="entry-blur-img select-none"
                        />
                        <div className="entry-blur-tint" />
                      </div>
                    )}
                  </div>
                );
              })}

              <div ref={baseShadeRef} className="slide-shade" style={{ zIndex: 2 }} aria-hidden="true" />

              {turn && (
                <svg className="reveal-ring" viewBox={`0 0 ${pw} ${ph}`} style={{ zIndex: 4 }} aria-hidden="true">
                  <g ref={ringGroupRef} style={{ opacity: 0 }}>
                    <circle
                      ref={ringHaloRef}
                      cx={turn.cx}
                      cy={turn.cy}
                      r={0}
                      fill="none"
                      stroke="rgba(251, 241, 207, 0.24)"
                      strokeWidth={6}
                    />
                    <circle
                      ref={ringCoreRef}
                      cx={turn.cx}
                      cy={turn.cy}
                      r={0}
                      fill="none"
                      stroke="rgba(251, 241, 207, 0.88)"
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
    </PageSizeProvider>
  );
}
