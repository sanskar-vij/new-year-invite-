import type { CSSProperties } from 'react';
import { cn } from '../../utils/cn';

interface TextProps {
  /** Top edge, in page-width units (the page is 100 wide × 222 tall). */
  top: number;
  /** Font size, in page-width units. */
  size: number;
  lines: string[];
  lineHeight?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Text layer primitives. Every heading and paragraph on the card is one of these,
 * so any line can be re-worded, moved (top) or resized (size) on its own.
 */

/** Small capital letters, cream white — kickers and supporting lines. */
export function Caps({ top, size, lines, lineHeight = 1.5, className, style }: TextProps) {
  return (
    <div
      className={cn('t-caps absolute inset-x-0 text-center', className)}
      style={{ top: `${top}cqw`, fontSize: `${size}cqw`, lineHeight, ...style }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}

/** Classic serif body text. */
export function Serif({ top, size, lines, lineHeight = 1.35, className, style }: TextProps) {
  return (
    <div
      className={cn('t-serif absolute inset-x-0 text-center', className)}
      style={{ top: `${top}cqw`, fontSize: `${size}cqw`, lineHeight, ...style }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}

/** Large cream serif title. */
export function Display({ top, size, lines, lineHeight = 1.15, className, style }: TextProps) {
  return (
    <div
      className={cn('t-display absolute inset-x-0 text-center', className)}
      style={{ top: `${top}cqw`, fontSize: `${size}cqw`, lineHeight, ...style }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}

/** Golden calligraphy. */
export function Script({ top, size, lines, lineHeight = 1.2, className, style }: TextProps) {
  return (
    <div
      className={cn('t-script gold-fill gold-glow absolute inset-x-0 text-center', className)}
      style={{ top: `${top}cqw`, fontSize: `${size}cqw`, lineHeight, ...style }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}

/** Metallic gold serif capitals (e.g. "RSVP"). */
export function Heading({ top, size, lines, lineHeight = 1.15, className, style }: TextProps) {
  return (
    <div
      className={cn('t-heading gold-fill gold-glow absolute inset-x-0 text-center', className)}
      style={{ top: `${top}cqw`, fontSize: `${size}cqw`, lineHeight, ...style }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}
