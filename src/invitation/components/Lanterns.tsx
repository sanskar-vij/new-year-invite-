import { useState } from 'react';
import { assets } from '../assets';
import { useSound } from '../hooks/useAudio';
import { Cutout, Glow } from './Cutout';
import { emitFireworkBurst } from './Fireworks';

interface Props {
  bottom?: number;
  /** Width of each lantern in page-width units. */
  width?: number;
  inset?: number;
  pageKey?: string;
}

/**
 * Two interactive golden lanterns flanking the year.
 * Features a gentle breeze sway, warm pulsing aura, and live dancing candle flame inside the glass.
 * Clicking toggles candlelight glow and launches sparks.
 */
export default function Lanterns({ bottom = 1.5, width = 24, inset = 1, pageKey }: Props) {
  const [litLeft, setLitLeft] = useState(true);
  const [litRight, setLitRight] = useState(true);
  const { sparkle } = useSound();

  const toggle = (side: 'left' | 'right') => {
    sparkle();
    if (side === 'left') {
      const next = !litLeft;
      setLitLeft(next);
      if (next) emitFireworkBurst(0.14, 0.84, pageKey, 0.65);
    } else {
      const next = !litRight;
      setLitRight(next);
      if (next) emitFireworkBurst(0.86, 0.84, pageKey, 0.65);
    }
  };

  const renderLantern = (side: 'left' | 'right', lit: boolean, delay?: string) => {
    const pos = side === 'left' ? { left: `${inset}cqw` } : { right: `${inset}cqw` };
    const swayDelay = side === 'right' ? '-2.9s' : '0s';
    return (
      <button
        key={side}
        type="button"
        data-no-drag=""
        onClick={() => toggle(side)}
        aria-pressed={lit}
        aria-label={`${side === 'left' ? 'Left' : 'Right'} lantern candle ${lit ? 'lit' : 'dimmed'}`}
        title={lit ? 'Tap to dim lantern' : 'Tap to light lantern'}
        className="interactive-lantern absolute border-0 bg-transparent p-0"
        style={{
          bottom: `${bottom}cqw`,
          width: `${width}cqw`,
          height: `${(width * 4) / 3}cqw`,
          ...pos,
        }}
      >
        <span className="lantern-sway relative block h-full w-full" style={{ animationDelay: swayDelay }}>
          <Glow
            src={assets.lighting.lanternGlow}
            className={lit ? 'lantern-glow absolute inset-0 h-full w-full' : 'absolute inset-0 h-full w-full'}
            style={{
              objectFit: 'contain',
              animationDelay: delay,
              opacity: lit ? undefined : 0.08,
              transition: 'opacity 320ms ease',
            }}
          />
          <Cutout
            src={assets.lighting.lantern}
            className="absolute inset-0 h-full w-full"
            style={{
              objectFit: 'contain',
              filter: lit ? undefined : 'brightness(0.62) saturate(0.75)',
              transition: 'filter 320ms ease',
            }}
          />
          {/* Soft warm flame shimmer aligned directly over the candle wick inside the glass */}
          <span
            aria-hidden="true"
            className={lit ? 'lantern-flame is-lit' : 'lantern-flame'}
            style={{ animationDelay: delay }}
          />
        </span>
      </button>
    );
  };

  return (
    <>
      {renderLantern('left', litLeft)}
      {renderLantern('right', litRight, '-1.3s')}
    </>
  );
}
