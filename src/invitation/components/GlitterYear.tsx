import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { assets } from '../assets';

interface Props {
  top: number;
  size: number;
  text: string;
  /** Initial year before turning into `text` (e.g. "2026" -> "2027"). */
  fromText?: string;
  /** True once the page transition has finished so the flip happens in full view. */
  settled?: boolean;
  onCelebrate?: () => void;
  onTurnComplete?: () => void;
}

/** Dark-gold side walls of the extrusion, stepping back one layer at a time. */
const EXTRUDE = [
  '0.25cqw 0.25cqw 0 #a8862f',
  '0.5cqw 0.5cqw 0 #96762a',
  '0.75cqw 0.75cqw 0 #846624',
  '1cqw 1cqw 0 #72561d',
  '1.25cqw 1.25cqw 0 #604716',
  '1.5cqw 1.5cqw 0 #4e390f',
  '2cqw 2.8cqw 2.8cqw rgba(0,0,0,0.72)',
].join(', ');

function GlitterGlyph({ value }: { value: string }) {
  return (
    <span className="relative inline-block">
      {/* extruded side walls */}
      <span aria-hidden="true" className="absolute inset-0" style={{ color: '#3f2e0c', textShadow: EXTRUDE }}>
        {value}
      </span>
      {/* sparkling glitter face */}
      <span
        className="relative"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(255,254,244,0.95) 0%, rgba(255,249,218,0.55) 20%, rgba(255,238,186,0.08) 42%, rgba(176,126,36,0.26) 63%, rgba(196,146,48,0.05) 78%, rgba(255,246,208,0.65) 100%), url("${assets.textures.goldGlitter}")`,
          backgroundSize: '100% 100%, 150% auto',
          backgroundPosition: '0 0, 35% 40%',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {value}
      </span>
      {/* moving sheen */}
      <span aria-hidden="true" className="sheen absolute inset-0">
        {value}
      </span>
    </span>
  );
}

/**
 * 3D golden year typography with an animated midnight flip from `fromText` ("2026") to `text` ("2027").
 * Tapping replays the 2026 -> 2027 transition and launches celebratory fireworks.
 */
export default function GlitterYear({
  top,
  size,
  text,
  fromText,
  settled = true,
  onCelebrate,
  onTurnComplete,
}: Props) {
  const hasTurn = Boolean(fromText && fromText !== text && fromText.length === text.length);
  const [turned, setTurned] = useState(!hasTurn);
  const [flashing, setFlashing] = useState(false);
  const [pulse, setPulse] = useState(false);
  const hasPlayedRef = useRef(false);
  const timerRef = useRef(0);
  const flashTimerRef = useRef(0);
  const pulseTimerRef = useRef(0);
  const onTurnCompleteRef = useRef(onTurnComplete);
  onTurnCompleteRef.current = onTurnComplete;

  const runTurnAnimation = useCallback((delayMs: number, notifyTurn: boolean) => {
    window.clearTimeout(timerRef.current);
    window.clearTimeout(flashTimerRef.current);
    setTurned(false);
    setFlashing(false);
    timerRef.current = window.setTimeout(() => {
      hasPlayedRef.current = true;
      setTurned(true);
      setFlashing(true);
      if (notifyTurn) onTurnCompleteRef.current?.();
      flashTimerRef.current = window.setTimeout(() => setFlashing(false), 950);
    }, delayMs);
  }, []);

  useEffect(() => {
    if (!hasTurn) {
      setTurned(true);
      return;
    }
    if (!settled) {
      if (!hasPlayedRef.current) setTurned(false);
      return;
    }
    if (hasPlayedRef.current) return;
    runTurnAnimation(520, true);
  }, [hasTurn, settled, runTurnAnimation]);

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
      window.clearTimeout(flashTimerRef.current);
      window.clearTimeout(pulseTimerRef.current);
    },
    [],
  );

  const handleClick = () => {
    setPulse(true);
    window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setPulse(false), 450);
    if (hasTurn) {
      runTurnAnimation(220, false);
    }
    onCelebrate?.();
  };

  let prefix = text;
  let oldTail = '';
  let newTail = '';
  if (hasTurn && fromText) {
    let idx = 0;
    while (idx < text.length && fromText[idx] === text[idx]) idx++;
    prefix = text.slice(0, idx);
    oldTail = fromText.slice(idx);
    newTail = text.slice(idx);
  }

  const inner = (
    <span
      className="relative inline-flex items-baseline justify-center transition-transform duration-300 ease-out"
      style={{ transform: pulse ? 'scale(1.07)' : 'scale(1)', perspective: '42cqw' }}
    >
      {/* light pooling behind */}
      <span
        aria-hidden="true"
        className="absolute"
        style={{
          left: '-8%',
          right: '-8%',
          top: '18%',
          height: '90%',
          background: 'radial-gradient(50% 55% at 50% 55%, rgba(255,228,160,0.58), rgba(255,228,160,0) 72%)',
          filter: 'blur(3cqw)',
        }}
      />
      <GlitterGlyph value={prefix} />
      {hasTurn && (
        <span className="year-digit-slot relative inline-grid place-items-center">
          <span className={cn('year-digit year-digit-old', turned && 'is-turned')} aria-hidden={turned}>
            <GlitterGlyph value={oldTail} />
          </span>
          <span className={cn('year-digit year-digit-new', turned && 'is-turned')} aria-hidden={!turned}>
            <GlitterGlyph value={newTail} />
          </span>
          {flashing && <span className="year-turn-flash" aria-hidden="true" />}
        </span>
      )}
    </span>
  );

  return (
    <div
      className="absolute inset-x-0 text-center"
      style={{
        top: `${top}cqw`,
        fontSize: `${size}cqw`,
        lineHeight: 1,
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        letterSpacing: '0.02em',
        fontVariantNumeric: 'lining-nums tabular-nums',
        fontFeatureSettings: '"lnum" 1, "tnum" 1',
      }}
    >
      {onCelebrate || hasTurn ? (
        <button
          type="button"
          data-no-drag=""
          onClick={handleClick}
          className="border-0 bg-transparent p-0 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
          aria-label={`Celebrate ${fromText ?? ''} to ${text} with fireworks`}
          title="Tap to replay 2026 → 2027 & fireworks!"
        >
          {inner}
        </button>
      ) : (
        inner
      )}
    </div>
  );
}
