import type { CSSProperties } from 'react';
import { assets } from '../assets';
import { Glow } from './Cutout';

interface Props {
  /** Vertical position in page-width units. */
  top?: number;
}

/**
 * Exact pixel-measured bulb centers in `string-lights.webp` (1024x576)
 * inside the `-2cqw`, `104cqw x 18cqw`, `object-position: center 48%` box.
 */
const BULB_CENTERS = [
  { bx: 5.31, by: 9.19 },
  { bx: 14.44, by: 13.8 },
  { bx: 24.85, by: 15.6 },
  { bx: 34.94, by: 13.88 },
  { bx: 44.18, by: 9.35 },
  { bx: 52.0, by: 3.64 },
  { bx: 59.77, by: 9.42 },
  { bx: 68.98, by: 13.88 },
  { bx: 79.12, by: 15.6 },
  { bx: 89.43, by: 13.82 },
  { bx: 98.59, by: 9.19 },
];

function makeBulbMask(indices: number[]): string {
  return indices
    .map((i) => {
      const b = BULB_CENTERS[i];
      return `radial-gradient(6.2cqw 6.2cqw at ${b.bx}cqw ${b.by}cqw, #000 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)`;
    })
    .join(', ');
}

const EVEN_MASK = makeBulbMask([0, 2, 4, 6, 8, 10]);
const ODD_MASK = makeBulbMask([1, 3, 5, 7, 9]);

/**
 * Warm festoon lights on a double swag.
 * Animates masked overlays of the artwork itself directly inside the page stacking context,
 * so the real painted bulbs shimmer naturally with zero separate halo circles.
 */
export default function StringLights({ top = 1.5 }: Props) {
  const shared: CSSProperties = {
    top: `${top}cqw`,
    left: '-2cqw',
    width: '104cqw',
    height: '18cqw',
    objectFit: 'cover',
    objectPosition: 'center 48%',
  };

  return (
    <>
      <Glow src={assets.lighting.stringLights} className="lights-breathe absolute" style={shared} />
      <Glow
        src={assets.lighting.stringLights}
        className="lights-wave absolute"
        style={{
          ...shared,
          WebkitMaskImage: EVEN_MASK,
          maskImage: EVEN_MASK,
        }}
      />
      <Glow
        src={assets.lighting.stringLights}
        className="lights-wave absolute"
        style={{
          ...shared,
          animationDelay: '-1.55s',
          animationDuration: '3.1s',
          WebkitMaskImage: ODD_MASK,
          maskImage: ODD_MASK,
        }}
      />
    </>
  );
}
