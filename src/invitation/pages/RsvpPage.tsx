import { useEffect, useRef, useState, type FormEvent } from 'react';
import { cn } from '../../utils/cn';
import { copyText } from '../../utils/clipboard';
import { assets } from '../assets';
import ChimneySmoke from '../components/ChimneySmoke';
import CornerOrnaments from '../components/CornerOrnaments';
import { emitFireworkBurst, emitGrandFinale } from '../components/Fireworks';
import Icon from '../components/Icon';
import Layer from '../components/Layer';
import PageShell from '../components/PageShell';
import PineBranches from '../components/PineBranches';
import RsvpFrame from '../components/RsvpFrame';
import SceneImage from '../components/SceneImage';
import Sparkles from '../components/Sparkles';
import StringLights from '../components/StringLights';
import { Heading, Script, Serif } from '../components/TextLayer';
import { content } from '../content';
import { useSound } from '../hooks/useAudio';
import { lerp, useStageSize } from '../hooks/usePageSize';

type RsvpStatus = 'attending' | 'maybe' | 'declined';

interface RsvpRecord {
  name: string;
  status: RsvpStatus;
  guests: number;
  note: string;
}

const RSVP_STORAGE_KEY = 'ny2027-rsvp-response';

const STATUS_LABELS: Record<RsvpStatus, string> = {
  attending: 'Joyfully Attending',
  maybe: 'Maybe',
  declined: "Can't Make It",
};

const QUICK_NOTES = ['Dance Classics', 'Warm Cider & Jazz', 'Midnight Fireworks'];

function loadRsvp(): RsvpRecord | null {
  try {
    const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RsvpRecord>;
    if (
      typeof parsed.name === 'string' &&
      (parsed.status === 'attending' || parsed.status === 'maybe' || parsed.status === 'declined') &&
      typeof parsed.guests === 'number'
    ) {
      return {
        name: parsed.name,
        status: parsed.status,
        guests: Math.min(8, Math.max(1, parsed.guests)),
        note: typeof parsed.note === 'string' ? parsed.note : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * PAGE 4 — RSVP
 * Interactive phone/email copy actions plus a full RSVP form and persisted confirmation pass.
 */
export default function RsvpPage({ active }: { active: boolean }) {
  const c = content.rsvp;
  const { sparkle, sealBreak } = useSound();
  const { compact: t, pw, ph } = useStageSize();
  const [saved, setSaved] = useState<RsvpRecord | null>(loadRsvp);
  const [formOpen, setFormOpen] = useState(false);
  const [status, setStatus] = useState<RsvpStatus>(saved?.status ?? 'attending');
  const [name, setName] = useState(saved?.name ?? '');
  const [guests, setGuests] = useState(saved?.guests ?? 2);
  const [note, setNote] = useState(saved?.note ?? '');
  const [error, setError] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [hearthKey, setHearthKey] = useState(0);
  const [cabinToast, setCabinToast] = useState<number | null>(null);
  const timerRef = useRef(0);
  const cabinTimerRef = useRef(0);

  useEffect(() => {
    if (!active) {
      setFormOpen(false);
      setError(null);
    }
    return () => {
      window.clearTimeout(timerRef.current);
      window.clearTimeout(cabinTimerRef.current);
    };
  }, [active]);

  const handleRsvpCabin = () => {
    sparkle();
    setHearthKey((k) => k + 1);
    emitFireworkBurst(0.78, 0.34, 'rsvp', 0.85);
    window.clearTimeout(cabinTimerRef.current);
    setCabinToast(Date.now());
    cabinTimerRef.current = window.setTimeout(() => setCabinToast(null), 1900);
  };

  const handleCrestCelebrate = () => {
    sealBreak();
    emitGrandFinale('rsvp');
  };

  const handleCopy = async (value: string, label: string) => {
    sparkle();
    const ok = await copyText(value);
    setCopiedMsg(ok ? `${label} copied!` : value);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiedMsg(null), 2400);
  };

  const openFormWith = (initialStatus: RsvpStatus) => {
    sparkle();
    setStatus(initialStatus);
    if (saved) {
      setName(saved.name);
      setGuests(saved.guests);
      setNote(saved.note);
    }
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name');
      return;
    }
    const record: RsvpRecord = {
      name: trimmed,
      status,
      guests: status === 'declined' ? 0 : guests,
      note: note.trim(),
    };
    setSaved(record);
    setFormOpen(false);
    setError(null);
    try {
      window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(record));
    } catch {
      /* ignore storage errors */
    }
    if (status === 'declined') {
      sparkle();
    } else {
      sealBreak();
      emitGrandFinale('rsvp');
    }
  };

  const lightsTop = lerp(1.5, 0.5, t);
  const pineWidth = lerp(66, 54, t);
  const frameTop = lerp(29, 17, t);
  const headingTop = lerp(32, 20, t);
  const deadlineTop = lerp(53, 37, t);
  const chipsTop = lerp(76, 56.5, t);
  const copiedTop = lerp(99, 77, t);
  const cardTop = lerp(106, 82, t);
  const closingTop = lerp(172, 134, t);
  const creditTop = closingTop + lerp(20, 17.5, t);
  const forestBottom = lerp(0, -14, t);
  const cornerWidth = lerp(30, 23, t);
  const pageCqwH = pw > 0 ? (ph / pw) * 100 : 187.5;
  const cabBottom = Math.max(43, forestBottom + 52);
  const cabHeight = 10;
  const cabTop = pageCqwH - cabBottom - cabHeight;
  const cabinToastTop = cabTop - (cardTop + 37) >= 9 ? cabTop - 7.5 : cabTop + cabHeight + 1.5;

  return (
    <PageShell pageKey="rsvp" active={active} fireworks={0.8}>
      {/* pine forest and cabin anchored to bottom with warm hearth & synced chimney smoke */}
      <Layer depth={1}>
        <div
          className="pointer-events-none absolute inset-x-0"
          style={{ bottom: `${forestBottom}cqw`, height: '126cqw' }}
        >
          <SceneImage src={assets.scenes.forestRsvp} top={0} height={126} position="center 100%" />
          <span
            key={hearthKey}
            aria-hidden="true"
            className={
              hearthKey > 0
                ? 'glow-screen hearth-glow is-stoked pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full'
                : 'glow-screen hearth-glow pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full'
            }
            style={{ left: '74.5cqw', top: '72.5cqw', width: '32cqw', height: '20cqw' }}
          />
          <ChimneySmoke x={82.6} y={58.5} scale={0.95} active={active} />
        </div>
      </Layer>
      {/* keeps the closing message readable on the snow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{ height: '56cqw', background: 'linear-gradient(to top, rgba(4,10,24,0.86), rgba(4,10,24,0))' }}
      />
      <PineBranches width={pineWidth} />
      <StringLights top={lightsTop} />

      <div className="page-fit">
        <Layer depth={6}>
          <button
            type="button"
            data-no-drag=""
            onClick={handleRsvpCabin}
            aria-label="Tap cozy forest cabin"
            title="Tap the cabin"
            className="interactive-lantern absolute rounded-[3cqw] border-0 bg-transparent p-0"
            style={{ left: '64cqw', bottom: `${cabBottom}cqw`, width: '24cqw', height: `${cabHeight}cqw` }}
          />
          {cabinToast && (
            <div
              key={cabinToast}
              aria-live="polite"
              className="anim-toast-rise pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-[3.2cqw] py-[0.8cqw] t-caps"
              style={{
                left: '50%',
                top: `${cabinToastTop}cqw`,
                fontSize: '2.3cqw',
                color: 'var(--gold-100)',
                background: 'rgba(8, 20, 44, 0.92)',
                border: '0.22cqw solid rgba(236, 210, 138, 0.55)',
              }}
            >
              Warm Fireside Awaits ✦
            </div>
          )}
          <Serif top={deadlineTop} size={lerp(4.6, 4.2, t)} lines={[...c.deadline]} lineHeight={1.36} />

          {/* Clickable phone & email */}
          <div
            className="absolute inset-x-[13cqw] flex flex-col gap-[1.8cqw]"
            style={{ top: `${chipsTop}cqw` }}
            data-no-drag=""
          >
            <div className="interactive-row flex items-center justify-between rounded-[2cqw] px-[2.4cqw] py-[1.2cqw]">
              <button
                type="button"
                onClick={() => void handleCopy(c.phone, 'Phone')}
                className="flex items-center gap-[2.4cqw] border-0 bg-transparent p-0 text-left"
                title="Tap to copy phone number"
              >
                <Icon name="phone" size="4.4cqw" />
                <span className="t-serif" style={{ fontSize: '4.1cqw' }}>
                  {c.phone}
                </span>
              </button>
              <a
                href={`tel:${c.phone.replace(/\s+/g, '')}`}
                onClick={() => sparkle()}
                className="t-caps rounded-full px-[2cqw] py-[0.5cqw] no-underline"
                style={{
                  fontSize: '2cqw',
                  color: 'var(--gold-200)',
                  background: 'rgba(236, 210, 138, 0.12)',
                  border: '0.2cqw solid rgba(236, 210, 138, 0.35)',
                }}
              >
                Call
              </a>
            </div>

            <div className="interactive-row flex items-center justify-between rounded-[2cqw] px-[2.4cqw] py-[1.2cqw]">
              <button
                type="button"
                onClick={() => void handleCopy(c.email, 'Email')}
                className="flex min-w-0 items-center gap-[2.4cqw] border-0 bg-transparent p-0 text-left"
                title="Tap to copy email address"
              >
                <Icon name="mail" size="4.4cqw" />
                <span className="t-serif truncate" style={{ fontSize: '3.9cqw' }}>
                  {c.email}
                </span>
              </button>
              <a
                href={`mailto:${c.email}?subject=${encodeURIComponent('RSVP: New Year Party 2027')}`}
                onClick={() => sparkle()}
                className="t-caps shrink-0 rounded-full px-[2cqw] py-[0.5cqw] no-underline"
                style={{
                  fontSize: '2cqw',
                  color: 'var(--gold-200)',
                  background: 'rgba(236, 210, 138, 0.12)',
                  border: '0.2cqw solid rgba(236, 210, 138, 0.35)',
                }}
              >
                Mail
              </a>
            </div>
          </div>

          {copiedMsg && (
            <div className="absolute inset-x-0 flex justify-center" style={{ top: `${copiedTop}cqw` }}>
              <span
                className="flex items-center gap-[1cqw] rounded-full px-[2.8cqw] py-[0.5cqw] t-caps"
                style={{
                  fontSize: '2.2cqw',
                  color: 'var(--gold-100)',
                  background: 'rgba(13, 33, 68, 0.92)',
                  border: '0.22cqw solid rgba(236, 210, 138, 0.5)',
                }}
              >
                <Icon name="check" size="2.6cqw" />
                {copiedMsg}
              </span>
            </div>
          )}

          {/* Interactive RSVP Response Card */}
          <div
            data-no-drag=""
            className={`interactive-panel absolute inset-x-[9cqw] rounded-[3.2cqw] p-[3.6cqw]${saved ? ' saved-pass-card' : ''}`}
            style={{ top: `${cardTop}cqw` }}
          >
            {saved ? (
              <div className="flex flex-col items-center text-center">
                <div
                  className="flex items-center gap-[1.4cqw] rounded-full px-[3cqw] py-[0.7cqw] t-caps"
                  style={{
                    fontSize: '2.3cqw',
                    color: 'var(--gold-100)',
                    background: 'rgba(236, 210, 138, 0.2)',
                    border: '0.22cqw solid rgba(236, 210, 138, 0.5)',
                  }}
                >
                  <Icon name="check" size="2.8cqw" />
                  <span>{STATUS_LABELS[saved.status]}</span>
                </div>
                <div className="gold-fill t-heading mt-[2cqw]" style={{ fontSize: '4.6cqw' }}>
                  {saved.name}
                </div>
                <div className="t-serif mt-[0.6cqw]" style={{ fontSize: '3.5cqw', color: 'rgba(244, 236, 217, 0.85)' }}>
                  {saved.status === 'declined'
                    ? 'We will miss celebrating with you!'
                    : `${saved.guests} ${saved.guests === 1 ? 'Guest' : 'Guests'} confirmed`}
                </div>
                {saved.note && (
                  <div className="t-serif mt-[1cqw] italic" style={{ fontSize: '3.1cqw', color: 'var(--gold-200)' }}>
                    “{saved.note}”
                  </div>
                )}
                <div className="mt-[2.6cqw] flex flex-wrap items-center justify-center gap-[1.8cqw]">
                  <button
                    type="button"
                    onClick={() => openFormWith(saved.status)}
                    className="rounded-full px-[2.8cqw] py-[1cqw] t-caps"
                    style={{
                      fontSize: '2.2cqw',
                      color: 'var(--gold-200)',
                      background: 'rgba(236, 210, 138, 0.1)',
                      border: '0.22cqw solid rgba(236, 210, 138, 0.45)',
                    }}
                  >
                    Update RSVP
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        `RSVP Confirmed: ${saved.name} (${STATUS_LABELS[saved.status]}${saved.status === 'declined' ? '' : `, ${saved.guests} ${saved.guests === 1 ? 'Guest' : 'Guests'}`}) — New Year Party 2027`,
                        'Pass',
                      )
                    }
                    className="flex items-center gap-[1cqw] rounded-full px-[2.6cqw] py-[1cqw] t-caps"
                    style={{
                      fontSize: '2.2cqw',
                      color: 'var(--gold-200)',
                      background: 'rgba(236, 210, 138, 0.1)',
                      border: '0.22cqw solid rgba(236, 210, 138, 0.45)',
                    }}
                  >
                    <Icon name="copy" size="2.6cqw" tone="current" />
                    <span>Share</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sealBreak();
                      emitGrandFinale('rsvp');
                    }}
                    className="anim-btn-glow flex items-center gap-[1.2cqw] rounded-full px-[2.8cqw] py-[1cqw] t-caps"
                    style={{
                      fontSize: '2.2cqw',
                      color: '#071229',
                      background: 'linear-gradient(180deg, #fbf1cf 0%, #d6b25a 100%)',
                      border: 0,
                    }}
                  >
                    <Icon name="sparkles" size="2.7cqw" tone="current" />
                    <span>Celebrate</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center">
                <div className="gold-fill t-caps" style={{ fontSize: '2.8cqw', letterSpacing: '0.15em' }}>
                  Respond Online
                </div>
                <p className="t-serif mt-[1.2cqw] mb-0" style={{ fontSize: '3.4cqw', color: 'rgba(244, 236, 217, 0.85)' }}>
                  Will you join us under the Aspen stars?
                </p>
                <div className="mt-[2.6cqw] grid w-full grid-cols-3 gap-[1.8cqw]">
                  {(['attending', 'maybe', 'declined'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => openFormWith(st)}
                      className={cn(
                        'rounded-[2cqw] px-[1.4cqw] py-[1.6cqw] t-caps transition-transform active:scale-95',
                        st === 'attending' && 'anim-btn-glow',
                      )}
                      style={{
                        fontSize: '2.15cqw',
                        color: st === 'attending' ? '#071229' : 'var(--gold-200)',
                        background:
                          st === 'attending'
                            ? 'linear-gradient(180deg, #fbf1cf 0%, #d6b25a 100%)'
                            : 'rgba(236, 210, 138, 0.1)',
                        border: st === 'attending' ? 0 : '0.22cqw solid rgba(236, 210, 138, 0.4)',
                      }}
                    >
                      {st === 'attending' ? 'Attending' : st === 'maybe' ? 'Maybe' : "Can't Go"}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Script top={closingTop} size={lerp(7.1, 6.2, t)} lines={[...c.closing]} lineHeight={1.38} />
          <div className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ top: `${creditTop}cqw` }}>
            <a
              href={c.creditUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-no-drag=""
              onClick={() => sparkle()}
              aria-label={`${c.creditLabel} (opens in a new tab)`}
              className="interactive-row pointer-events-auto inline-flex items-center gap-[1.2cqw] rounded-full px-[3.2cqw] py-[0.85cqw] t-caps no-underline"
              style={{
                fontSize: `${lerp(2.15, 2.05, t)}cqw`,
                letterSpacing: '0.14em',
                color: 'var(--gold-100)',
                background: 'rgba(6, 15, 36, 0.86)',
                border: '0.22cqw solid rgba(236, 210, 138, 0.45)',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)',
              }}
            >
              <span>{c.creditLabel}</span>
              <span aria-hidden="true" style={{ color: 'var(--gold-300)' }}>
                ↗
              </span>
            </a>
          </div>
        </Layer>

        {/* interactive ornamental frame, heading on top of it */}
        <Layer depth={7}>
          <RsvpFrame top={frameTop} />
          <Heading top={headingTop} size={11.5} lines={[c.title]} />
          <button
            type="button"
            data-no-drag=""
            onClick={handleCrestCelebrate}
            aria-label="Celebrate New Year RSVP with fireworks"
            title="Tap RSVP crest"
            className="rsvp-crest-btn absolute left-1/2 -translate-x-1/2 rounded-[2.5cqw] border-0 bg-transparent p-0"
            style={{ top: `${frameTop}cqw`, width: '64cqw', height: '22cqw' }}
          />
        </Layer>

        {/* Interactive RSVP Form Overlay */}
        {formOpen && (
          <div
            data-no-drag=""
            className="interactive-panel rsvp-modal anim-pop absolute inset-x-[6cqw] z-20 rounded-[3.5cqw] p-[4.5cqw]"
            style={{ top: '38cqw' }}
            role="dialog"
            aria-label="RSVP Form"
          >
            <form onSubmit={handleSubmit} className="flex flex-col gap-[2.8cqw]">
              <div className="flex items-center justify-between">
                <span className="gold-fill t-caps" style={{ fontSize: '3.2cqw' }}>
                  Your RSVP
                </span>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-full px-[2.4cqw] py-[0.6cqw] t-caps"
                  style={{
                    fontSize: '2.2cqw',
                    color: 'var(--gold-200)',
                    background: 'rgba(236, 210, 138, 0.1)',
                    border: '0.22cqw solid rgba(236, 210, 138, 0.4)',
                  }}
                >
                  Cancel
                </button>
              </div>

              <label className="flex flex-col gap-[1cqw]">
                <span className="t-caps" style={{ fontSize: '2.3cqw', color: 'var(--gold-200)' }}>
                  Guest Name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g. Jordan & Alex"
                  maxLength={60}
                  className="rsvp-input rounded-[1.8cqw] px-[2.8cqw] py-[1.8cqw] t-serif"
                />
              </label>

              <div className="flex flex-col gap-[1cqw]">
                <span className="t-caps" style={{ fontSize: '2.3cqw', color: 'var(--gold-200)' }}>
                  Response
                </span>
                <div className="grid grid-cols-3 gap-[1.6cqw]">
                  {(['attending', 'maybe', 'declined'] as const).map((st) => {
                    const activeSt = status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          sparkle();
                          setStatus(st);
                        }}
                        className="rounded-[1.8cqw] px-[1.2cqw] py-[1.4cqw] t-caps"
                        style={{
                          fontSize: '2.05cqw',
                          color: activeSt ? '#071229' : 'var(--gold-200)',
                          background: activeSt
                            ? 'linear-gradient(180deg, #fbf1cf 0%, #d6b25a 100%)'
                            : 'rgba(236, 210, 138, 0.08)',
                          border: activeSt ? 0 : '0.22cqw solid rgba(236, 210, 138, 0.35)',
                        }}
                      >
                        {st === 'attending' ? 'Attending' : st === 'maybe' ? 'Maybe' : 'Decline'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {status !== 'declined' && (
                <div className="flex items-center justify-between">
                  <span className="t-caps" style={{ fontSize: '2.3cqw', color: 'var(--gold-200)' }}>
                    Party Size
                  </span>
                  <div className="flex items-center gap-[2.2cqw]">
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="flex items-center justify-center rounded-full t-heading"
                      style={{
                        width: '6.8cqw',
                        height: '6.8cqw',
                        fontSize: '4.2cqw',
                        background: 'rgba(236, 210, 138, 0.12)',
                        border: '0.22cqw solid rgba(236, 210, 138, 0.45)',
                        color: 'var(--gold-200)',
                      }}
                      aria-label="Decrease guests"
                    >
                      −
                    </button>
                    <span key={guests} className="anim-heart-pop t-heading inline-block" style={{ fontSize: '4.4cqw', minWidth: '5cqw', textAlign: 'center' }}>
                      {guests}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.min(8, g + 1))}
                      className="flex items-center justify-center rounded-full t-heading"
                      style={{
                        width: '6.8cqw',
                        height: '6.8cqw',
                        fontSize: '4.2cqw',
                        background: 'rgba(236, 210, 138, 0.12)',
                        border: '0.22cqw solid rgba(236, 210, 138, 0.45)',
                        color: 'var(--gold-200)',
                      }}
                      aria-label="Increase guests"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-[1.2cqw]">
                <label className="flex flex-col gap-[1cqw]">
                  <span className="t-caps" style={{ fontSize: '2.3cqw', color: 'var(--gold-200)' }}>
                    Song Request or Note (Optional)
                  </span>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Any dietary needs or favorite track..."
                    maxLength={100}
                    className="rsvp-input rounded-[1.8cqw] px-[2.8cqw] py-[1.8cqw] t-serif"
                  />
                </label>
                <div className="flex flex-wrap gap-[1.2cqw]">
                  {QUICK_NOTES.map((chip) => {
                    const chosen = note === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          sparkle();
                          setNote(chosen ? '' : chip);
                        }}
                        className="rounded-full px-[2.2cqw] py-[0.55cqw] t-caps"
                        style={{
                          fontSize: '1.95cqw',
                          color: chosen ? '#071229' : 'var(--gold-200)',
                          background: chosen
                            ? 'linear-gradient(180deg, #fbf1cf 0%, #d6b25a 100%)'
                            : 'rgba(236, 210, 138, 0.1)',
                          border: chosen ? 0 : '0.2cqw solid rgba(236, 210, 138, 0.35)',
                        }}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="t-serif" style={{ fontSize: '3.2cqw', color: '#ffd1a9' }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="mt-[0.8cqw] rounded-full py-[2.2cqw] t-caps font-semibold"
                style={{
                  fontSize: '2.7cqw',
                  letterSpacing: '0.16em',
                  color: '#071229',
                  background: 'linear-gradient(180deg, #fbf1cf 0%, #d6b25a 100%)',
                  border: 0,
                }}
              >
                Confirm RSVP
              </button>
            </form>
          </div>
        )}
      </div>

      <Layer depth={5}>
        <Sparkles
          items={[
            { x: 8, y: 98, size: 3, delay: 0 },
            { x: 88, y: 112, size: 3.6, delay: 1.1 },
            { x: 12, y: 128, size: 2.4, delay: 2 },
            { x: 86, y: 84, size: 2.2, delay: 0.6 },
          ]}
        />
      </Layer>
      <CornerOrnaments corners={['bl', 'br']} width={cornerWidth} />
    </PageShell>
  );
}
