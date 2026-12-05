import type { IconName } from '../config';
import Icon from './Icon';

interface RowProps {
  top: number;
  icon: IconName;
  lines: string[];
  left?: number;
  iconSize?: number;
  size?: number;
  gap?: number;
}

/** Gold icon + its own text block. Icon and text are separate elements — change either one independently. */
export function DetailRow({ top, icon, lines, left = 20, iconSize = 8, size = 4.6, gap = 4.2 }: RowProps) {
  return (
    <div className="absolute flex items-center" style={{ top: `${top}cqw`, left: `${left}cqw`, gap: `${gap}cqw` }}>
      <Icon name={icon} size={`${iconSize}cqw`} />
      <div className="t-serif" style={{ fontSize: `${size}cqw`, lineHeight: 1.25, whiteSpace: 'nowrap' }}>
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
}

interface ContactProps {
  top: number;
  icon: IconName;
  text: string;
  left?: number;
}

/** Phone / e-mail line: icon and contact detail are two independent layers. */
export function ContactRow({ top, icon, text, left = 20 }: ContactProps) {
  return (
    <div className="absolute flex items-center" style={{ top: `${top}cqw`, left: `${left}cqw`, gap: '2.6cqw' }}>
      <Icon name={icon} size="5cqw" />
      <div className="t-serif" style={{ fontSize: '4.6cqw', lineHeight: 1.3, whiteSpace: 'nowrap' }}>
        {text}
      </div>
    </div>
  );
}
