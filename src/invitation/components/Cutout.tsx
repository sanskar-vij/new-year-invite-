import type { CSSProperties } from 'react';
import { cn } from '../../utils/cn';

interface Props {
  src: string;
  className?: string;
  style?: CSSProperties;
  alt?: string;
}

/**
 * Transparent artwork (WebP / PNG with a real alpha channel), composited normally —
 * so it keeps its own colours and shading on any background and can sit on any layer.
 */
export function Cutout({ src, className, style, alt = '' }: Props) {
  return <img src={src} alt={alt} draggable={false} className={cn('cutout', className)} style={style} />;
}

/**
 * Light emission (bulb halos, candle glow) — screen-blended, so it can only ever add light
 * to whatever is underneath. Keep it a direct child of the page (not inside a depth Layer).
 */
export function Glow({ src, className, style, alt = '' }: Props) {
  return <img src={src} alt={alt} draggable={false} className={cn('glow-screen', className)} style={style} />;
}
