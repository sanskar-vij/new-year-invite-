import { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { assets } from '../assets';
import ChimneySmoke from '../components/ChimneySmoke';
import CornerOrnaments from '../components/CornerOrnaments';
import Fireworks, { emitFireworkBurst } from '../components/Fireworks';
import GoldenMotes from '../components/GoldenMotes';
import Layer from '../components/Layer';
import PageShell from '../components/PageShell';
import Sparkles from '../components/Sparkles';
import { useSound } from '../hooks/useAudio';

interface Props {
  active: boolean;
  opened?: boolean;
  onEnter?: () => void;
}

const TREE_TWINKLE_LEFT =
  'radial-gradient(24cqw 48cqw at 10cqw 138cqw, #000 0%, rgba(0,0,0,0.65) 55%, rgba(0,0,0,0) 100%), radial-gradient(22cqw 34cqw at 10cqw 24cqw, #000 0%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0) 100%)';

const TREE_TWINKLE_RIGHT =
  'radial-gradient(24cqw 48cqw at 90cqw 136cqw, #000 0%, rgba(0,0,0,0.65) 55%, rgba(0,0,0,0) 100%), radial-gradient(22cqw 34cqw at 90cqw 26cqw, #000 0%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0) 100%)';

const LANTERN_GLOWS = [
  { x: 11.5, y: 86.6, size: 17, delay: '0s', dur: '2.6s' },
  { x: 50.0, y: 87.0, size: 17, delay: '-0.8s', dur: '3.1s' },
  { x: 88.7, y: 88.4, size: 17, delay: '-1.5s', dur: '2.8s' },
  { x: 16.6, y: 153.0, size: 18, delay: '-0.4s', dur: '3.3s' },
  { x: 84.4, y: 153.8, size: 18, delay: '-1.9s', dur: '2.9s' },
];

/**
 * PAGE 0 — ENTRY GATE
 * Uses the golden snowy archway & "Tap to Enter" design, layered with live starry fireworks,
 * warm flickering lantern glows, drifting golden motes, snowfall, sparkles, and expanding tap ripples.
 */
export default function EntryPage({ active, opened = false, onEnter }: Props) {
  const { sealBreak } = useSound();
  const [pressing, setPressing] = useState(false);
  const pressTimerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(pressTimerRef.current), []);

  const handleEnter = () => {
    setPressing(true);
    sealBreak();
    emitFireworkBurst(0.5, 0.28, 'entry', 1.15);
    onEnter?.();
    window.clearTimeout(pressTimerRef.current);
    pressTimerRef.current = window.setTimeout(() => setPressing(false), 300);
  };

  return (
    <PageShell pageKey="entry" active={active} fireworks={0}>
      <div className="entry-fit">
      {/* Full-width archway entry scene + seamless snow reflection extension at the bottom */}
      <Layer depth={1}>
        <img
          src={assets.scenes.entryGate}
          alt="New Year Party Invitation Archway"
          draggable={false}
          className="absolute left-0 top-0 select-none"
          style={{ width: '100cqw', height: '178cqw', objectFit: 'cover', objectPosition: 'center top' }}
        />
        <img
          src={assets.scenes.entryGate}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute left-0 select-none"
          style={{
            top: '177.2cqw',
            width: '100cqw',
            height: '45.5cqw',
            objectFit: 'cover',
            objectPosition: 'center bottom',
            transform: 'scaleY(-1)',
            opacity: 0.78,
            WebkitMaskImage:
              'linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.85) 35%, rgba(0,0,0,0.28) 78%, rgba(0,0,0,0) 100%)',
            maskImage:
              'linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.85) 35%, rgba(0,0,0,0.28) 78%, rgba(0,0,0,0) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{
            height: '48cqw',
            background:
              'linear-gradient(to bottom, rgba(5,14,36,0) 0%, rgba(5,14,36,0.52) 48%, rgba(4,10,24,0.92) 100%)',
          }}
        />
        <ChimneySmoke x={54.5} y={100.5} scale={0.58} active={active} />
        {/* Twinkling fairy lights woven into the snowy pine trees */}
        <img
          src={assets.scenes.entryGate}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="glow-screen entry-tree-twinkle pointer-events-none absolute left-0 top-0 select-none"
          style={{
            width: '100cqw',
            height: '178cqw',
            objectFit: 'cover',
            objectPosition: 'center top',
            WebkitMaskImage: TREE_TWINKLE_LEFT,
            maskImage: TREE_TWINKLE_LEFT,
          }}
        />
        <img
          src={assets.scenes.entryGate}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="glow-screen entry-tree-twinkle pointer-events-none absolute left-0 top-0 select-none"
          style={{
            width: '100cqw',
            height: '178cqw',
            objectFit: 'cover',
            objectPosition: 'center top',
            animationDelay: '-1.4s',
            WebkitMaskImage: TREE_TWINKLE_RIGHT,
            maskImage: TREE_TWINKLE_RIGHT,
          }}
        />
      </Layer>

      {/* Live warm candlelight halos centered cleanly inside each archway & path lantern */}
      {LANTERN_GLOWS.map((g, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="glow-screen entry-lantern-halo pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${g.x}cqw`,
            top: `${g.y}cqw`,
            width: `${g.size}cqw`,
            height: `${g.size}cqw`,
            animationDelay: g.delay,
            animationDuration: g.dur,
          }}
        />
      ))}

      {/* Golden fireworks in the night sky above the archway */}
      <Layer
        depth={2}
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0) 74%)',
          maskImage: 'linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0) 74%)',
        }}
      >
        <Fireworks active={active} intensity={0.75} pageKey="entry" />
      </Layer>

      {/* Floating golden bokeh */}
      <Layer depth={4}>
        <GoldenMotes />
      </Layer>

      {/* Twinkling starlight & lantern sparkles */}
      <Layer depth={5}>
        <Sparkles
          items={[
            { x: 11, y: 24, size: 3.4, delay: 0.2 },
            { x: 89, y: 28, size: 4.0, delay: 1.0 },
            { x: 10, y: 88, size: 3.0, delay: 1.7 },
            { x: 90, y: 88, size: 3.2, delay: 0.6 },
            { x: 50, y: 74, size: 3.6, delay: 1.3 },
            { x: 75, y: 48, size: 2.8, delay: 0.9 },
          ]}
        />
      </Layer>

      {/* Interactive hotspot & expanding tap-ripple rings aligned over the "Tap to Enter" plaque */}
      <Layer depth={7}>
        <button
          type="button"
          data-no-drag=""
          onClick={handleEnter}
          aria-label={opened ? 'Tap to enter invitation again' : 'Tap to enter invitation'}
          className={cn(
            'entry-plaque-hotspot absolute left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full border-0 bg-transparent p-0',
            pressing && 'is-pressed',
          )}
          style={{ top: '126cqw', width: '62cqw', height: '31cqw' }}
        >
          <span className="entry-plaque-glow" aria-hidden="true" />
          <span className="entry-tap-ring" aria-hidden="true" />
          <span className="entry-tap-ring entry-tap-ring-delay" aria-hidden="true" />
        </button>
      </Layer>
      </div>

      <CornerOrnaments corners={['bl', 'br']} width={26} />
    </PageShell>
  );
}
