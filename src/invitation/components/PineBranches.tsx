import type { CSSProperties } from 'react';
import { assets } from '../assets';
import { Cutout } from './Cutout';

interface Props {
  /** Width of each branch in page-width units. */
  width?: number;
}

const NEEDLE_GLINTS = [
  { x: 24, y: 28, delay: '0s' },
  { x: 52, y: 42, delay: '-1.4s' },
  { x: 38, y: 66, delay: '-2.7s' },
];

/**
 * Snow-laden pine branches hanging into the two top corners.
 * Gently sways in the winter breeze with twinkling frost glints along the needles.
 */
export default function PineBranches({ width = 66 }: Props) {
  const height = (width * 2) / 3;
  const branchWrap: CSSProperties = {
    top: '-2cqw',
    width: `${width}cqw`,
    height: `${height}cqw`,
  };
  const renderBranch = (side: 'left' | 'right') => (
    <div
      key={side}
      className={
        side === 'left'
          ? 'pine-sway-left pointer-events-none absolute'
          : 'pine-sway-right pointer-events-none absolute'
      }
      style={{
        ...branchWrap,
        ...(side === 'left' ? { left: '-2cqw' } : { right: '-2cqw' }),
      }}
    >
      <Cutout
        src={assets.architecture.pineBranches}
        className="h-full w-full"
        style={{
          objectFit: 'cover',
          filter: 'drop-shadow(0 1cqw 2cqw rgba(0, 0, 0, 0.35))',
        }}
      />
      {NEEDLE_GLINTS.map((g, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="pine-glint pointer-events-none absolute rounded-full"
          style={{
            left: `${g.x}%`,
            top: `${g.y}%`,
            animationDelay: side === 'right' ? `${parseFloat(g.delay) - 0.9}s` : g.delay,
          }}
        />
      ))}
    </div>
  );

  return (
    <>
      {renderBranch('left')}
      {renderBranch('right')}
    </>
  );
}
