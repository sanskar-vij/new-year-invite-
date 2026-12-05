import type { CSSProperties } from 'react';
import { assets } from '../assets';
import { Cutout } from './Cutout';

export type Corner = 'tl' | 'tr' | 'bl' | 'br';

interface Props {
  /** Which corners get the ornament — each page decides independently. */
  corners: Corner[];
  /** Width in page-width units. */
  width?: number;
  inset?: number;
}

/**
 * Golden filigree corner ornaments (transparent artwork).
 * One asset mirrored into each requested corner, so every corner can be sized, moved or removed on its own.
 */
export default function CornerOrnaments({ corners, width = 38, inset = 0.8 }: Props) {
  const height = (width * 3) / 4; // artwork aspect 4:3
  return (
    <>
      {corners.map((c) => {
        const style: CSSProperties = {
          width: `${width}cqw`,
          height: `${height}cqw`,
          objectFit: 'contain',
          objectPosition: 'left top',
          transform: c === 'tl' ? 'none' : c === 'tr' ? 'scaleX(-1)' : c === 'bl' ? 'scaleY(-1)' : 'scale(-1, -1)',
        };
        if (c === 'tl' || c === 'tr') style.top = `${inset}cqw`;
        else style.bottom = `${inset}cqw`;
        if (c === 'tl' || c === 'bl') style.left = `${inset}cqw`;
        else style.right = `${inset}cqw`;
        return <Cutout key={c} src={assets.ornaments.cornerFiligree} className="absolute" style={style} />;
      })}
    </>
  );
}
