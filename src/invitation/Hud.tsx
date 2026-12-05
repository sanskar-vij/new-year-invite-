import { cn } from '../utils/cn';
import Icon from './components/Icon';
import { content } from './content';

interface Props {
  current: number;
  turning: boolean;
  interacted: boolean;
  desktop: boolean;
  muted: boolean;
  onGo: (index: number, source?: 'dot') => void;
  onToggleSound: () => void;
}

/** Subtle page indicators, a slide hint and the sound switch. Lives below the card so it never covers the artwork. */
export default function Hud({ current, turning, interacted, desktop, muted, onGo, onToggleSound }: Props) {
  const labels = content.nav.labels;
  return (
    <div className="hud" data-no-drag="">
      <div className={cn('hud-hint', interacted && 'is-hidden')} aria-hidden={interacted}>
        <span>{desktop ? content.nav.hintDesktop : content.nav.hintMobile}</span>
        {!desktop && <Icon name="arrow-right" size={16} tone="current" className="hint-arrow" />}
      </div>

      <div className="hud-dots" role="tablist" aria-label="Invitation pages">
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={i === current}
            aria-label={label}
            className={cn('dot', i === current && 'is-active')}
            disabled={turning}
            onClick={() => onGo(i, 'dot')}
          >
            <span className="dot-label">{label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="hud-sound"
        onClick={onToggleSound}
        aria-pressed={!muted}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        title={muted ? 'Sound is off' : 'Sound is on'}
      >
        <Icon name={muted ? 'mute' : 'sound'} size={20} tone="current" />
      </button>
    </div>
  );
}
