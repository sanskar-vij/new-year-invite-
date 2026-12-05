import type { CSSProperties, ReactNode } from 'react';
import type { IconName } from '../config';
import { cn } from '../../utils/cn';

type Tone = 'gold' | 'current';

const GOLD_LINE = '#ecd28a';

function glyphs(stroke: string, light: string): Record<IconName, ReactNode> {
  const arm = { fill: 'none', stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return {
    calendar: (
      <>
        <path d="M7 1.5h2.2v4H7zM14.8 1.5H17v4h-2.2z" />
        <path
          fillRule="evenodd"
          d="M4 4h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm.5 5.5V20h15V9.5h-15Z"
        />
        <path d="M6 11.5h3v3H6zM10.5 11.5h3v3h-3zM15 11.5h3v3h-3zM6 16h3v3H6zM10.5 16h3v3h-3z" />
      </>
    ),
    clock: (
      <>
        <path
          fillRule="evenodd"
          d="M12 1.5C6.25 1.5 1.5 6.25 1.5 12S6.25 22.5 12 22.5 22.5 17.75 22.5 12 17.75 1.5 12 1.5Zm0 2.6a7.9 7.9 0 1 1 0 15.8 7.9 7.9 0 0 1 0-15.8Z"
        />
        <path d="M11 7h2v5.6l3.2 1.9-1 1.7-4.2-2.5V7Z" />
      </>
    ),
    pin: (
      <path
        fillRule="evenodd"
        d="M12 1.5a7.5 7.5 0 0 0-7.5 7.5c0 5.4 7.5 13.5 7.5 13.5S19.5 14.4 19.5 9A7.5 7.5 0 0 0 12 1.5Zm0 4.2a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6Z"
      />
    ),
    phone: (
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z" />
    ),
    mail: (
      <path
        fillRule="evenodd"
        d="M2 4.5h20a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1Zm1 2.9V18h18V7.4l-8.4 5.6a1 1 0 0 1-1.1 0L3 7.4Zm1.9-.9 7.1 4.7 7.1-4.7H4.9Z"
      />
    ),
    music: (
      <>
        <path d="M7.4 4.6 18.6 1.9v3.3L7.4 7.9Z" />
        <path d="M7.4 4.6h1.7v13.1H7.4zM16.9 2.4h1.7v13.1h-1.7z" />
        <ellipse cx="6.1" cy="18.4" rx="3.3" ry="2.5" transform="rotate(-18 6.1 18.4)" />
        <ellipse cx="15.6" cy="16.2" rx="3.3" ry="2.5" transform="rotate(-18 15.6 16.2)" />
      </>
    ),
    cloche: (
      <>
        <path d="M11.2 5.6h1.6v1.2h-1.6z" />
        <circle cx="12" cy="4.4" r="1.5" />
        <path d="M3.2 15.4a8.8 8.8 0 0 1 17.6 0Z" />
        <path d="M1.5 16.5h21a1.2 1.2 0 0 1 0 2.4h-21a1.2 1.2 0 0 1 0-2.4Z" />
        <path d="M5 19.8h14a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2Z" />
      </>
    ),
    guitar: (
      <>
        {/* tilted like a played guitar: neck to the upper right, body lower left */}
        <g transform="translate(12 12) rotate(32) scale(1.18) translate(-12 -11.25)">
          {/* two bouts (clockwise) + sound hole (counter-clockwise) → one silhouette with a hole */}
          <path d="M12 9.6a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM12 13.2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" />
          <path d="M12 13.9a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" />
          <path d="M11.2 1.4h1.6v8.8h-1.6z" />
          <path d="M10.4.3h3.2v2.3h-3.2z" />
          <path d="M9.4.7h1v.7h-1zM13.6.7h1v.7h-1z" />
          <path d="M9.6 6.2h4.8M9.6 8h4.8" {...arm} strokeWidth={0.5} />
        </g>
      </>
    ),
    fire: (
      <g transform="translate(12 12) scale(1.18) translate(-12 -11)">
        <path
          fillRule="evenodd"
          d="M12 1.8c.9 3.3 5.3 5.7 5.3 10.9a5.3 5.3 0 0 1-10.6 0c0-1.7.6-3.1 1.6-4.4.4 1.5 1.3 2.5 2.6 2.9-.5-3 1.1-6.4 1.1-9.4Zm0 10.4c-1.5 1.6-2.5 2.8-2.5 4.3a2.5 2.5 0 0 0 5 0c0-1.5-1-2.7-2.5-4.3Z"
        />
      </g>
    ),
    gift: (
      <>
        <path d="M2.8 7.6h18.4a.8.8 0 0 1 .8.8v2.4a.8.8 0 0 1-.8.8H2.8a.8.8 0 0 1-.8-.8V8.4a.8.8 0 0 1 .8-.8Z" />
        <path d="M4.4 12.6h15.2v7.6a.8.8 0 0 1-.8.8H5.2a.8.8 0 0 1-.8-.8Z" />
        <path d="M10.9 7.6h2.2v13.4h-2.2z" fill={light} />
        <path d="M12 7.6C8.8 7.6 6 6.1 6 4.2 6 2.9 7 2.1 8.2 2.1c1.8 0 3.2 2.4 3.8 5.5Zm0 0c3.2 0 6-1.5 6-3.4 0-1.3-1-2.1-2.2-2.1-1.8 0-3.2 2.4-3.8 5.5Z" />
      </>
    ),
    snowflake: (
      <>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <g key={a} transform={`rotate(${a} 12 12)`}>
            <path d="M12 2.2v19.6" {...arm} strokeWidth={1.5} />
            <path d="M12 6.2 9.7 8.5M12 6.2l2.3 2.3M12 10.4 9.4 13M12 10.4l2.6 2.6" {...arm} strokeWidth={1.2} />
          </g>
        ))}
        <circle cx="12" cy="12" r="1.3" fill={stroke} />
      </>
    ),
    sound: (
      <>
        <path d="M3.6 9.3v5.4h3.7l5 4.1V5.2l-5 4.1H3.6Z" />
        <path d="M15.4 8.6a4.8 4.8 0 0 1 0 6.8M18 6a8.5 8.5 0 0 1 0 12" {...arm} strokeWidth={1.8} />
      </>
    ),
    mute: (
      <>
        <path d="M3.6 9.3v5.4h3.7l5 4.1V5.2l-5 4.1H3.6Z" />
        <path d="M16 9.5l5 5M21 9.5l-5 5" {...arm} strokeWidth={1.8} />
      </>
    ),
    'chevron-left': <path d="M14.5 5.5 8 12l6.5 6.5" {...arm} strokeWidth={2} />,
    'chevron-right': <path d="M9.5 5.5 16 12l-6.5 6.5" {...arm} strokeWidth={2} />,
    'arrow-right': <path d="M4 12h15M13.5 6.5 20 12l-6.5 5.5" {...arm} strokeWidth={1.8} />,
    check: <path d="M5 12.5 9.5 17 19 7" {...arm} strokeWidth={2.2} />,
    copy: (
      <>
        <rect x="8.5" y="8.5" width="11" height="12" rx="2" {...arm} strokeWidth={1.7} />
        <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2.5" {...arm} strokeWidth={1.7} />
      </>
    ),
    heart: (
      <path d="M12 20.5s-7.4-4.7-9.2-9C1.5 8.3 3.4 4.8 6.8 4.4c1.9-.2 3.7.8 5.2 2.5 1.5-1.7 3.3-2.7 5.2-2.5 3.4.4 5.3 3.9 4 7.1-1.8 4.3-9.2 9-9.2 9Z" />
    ),
    sparkles: (
      <>
        <path d="M12 2.5 13.8 8.2 19.5 10 13.8 11.8 12 17.5 10.2 11.8 4.5 10 10.2 8.2Z" />
        <path d="M18.5 15.5 19.3 17.7 21.5 18.5 19.3 19.3 18.5 21.5 17.7 19.3 15.5 18.5 17.7 17.7Z" />
      </>
    ),
  };
}

interface Props {
  name: IconName;
  /** px number or any CSS length, e.g. "8cqw". */
  size?: number | string;
  /** 'gold' = metallic gradient fill (card artwork), 'current' = inherits text colour (controls). */
  tone?: Tone;
  className?: string;
  style?: CSSProperties;
}

/** The invitation's icon set, drawn as SVG. Each glyph is its own path group — swap one without touching another. */
export default function Icon({ name, size = 24, tone = 'gold', className, style }: Props) {
  const gold = tone === 'gold';
  const stroke = gold ? GOLD_LINE : 'currentColor';
  const s: CSSProperties = { width: size, height: size, display: 'block', flexShrink: 0, ...style };
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn(gold && 'icon-glow', className)}
      style={s}
      fill={gold ? 'url(#gold-grad)' : 'currentColor'}
      stroke="none"
      aria-hidden="true"
    >
      {glyphs(stroke, gold ? '#fbf1cf' : 'currentColor')[name]}
    </svg>
  );
}
