import type { CSSProperties } from 'react';
import { assets } from '../assets';
import { Cutout } from './Cutout';

interface Props {
  /** Width of each branch in page-width units. */
  width?: number;
}

/**
 * Snow-laden pine branches hanging into the two top corners.
 * Transparent artwork: the stars and fireworks show through the gaps between the needles.
 * One asset, mirrored for the right corner — move or scale either side independently.
 */
export default function PineBranches({ width = 66 }: Props) {
  const branch: CSSProperties = {
    top: '-2cqw',
    width: `${width}cqw`,
    height: `${(width * 2) / 3}cqw`,
    objectFit: 'cover',
    filter: 'drop-shadow(0 1cqw 2cqw rgba(0, 0, 0, 0.35))',
  };
  return (
    <>
      <Cutout
        src={assets.architecture.pineBranches}
        className="pine-sway-left absolute"
        style={{ ...branch, left: '-2cqw' }}
      />
      <Cutout
        src={assets.architecture.pineBranches}
        className="pine-sway-right absolute"
        style={{ ...branch, right: '-2cqw' }}
      />
    </>
  );
}
