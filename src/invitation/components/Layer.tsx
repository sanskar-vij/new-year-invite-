import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { config } from '../config';

interface LayerProps {
  /** 0 = flat on the card, 10 = floats the most. Independent per layer. */
  depth?: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Depth layer. It shifts with the card tilt, so each layer can be moved on its own.
 *
 * NOTE: never place a mix-blend-mode element (BlendImage) inside a Layer —
 * the transform creates a stacking context and the blend would no longer see the card.
 * Blended artwork is positioned directly on the page instead.
 */
export default function Layer({ depth = 0, children, className, style }: LayerProps) {
  const s = { ...style, '--d': String((depth / 10) * config.tilt.parallaxPx) } as CSSProperties;
  return (
    <div data-depth="" className={cn('pointer-events-none absolute inset-0', className)} style={s}>
      {children}
    </div>
  );
}
