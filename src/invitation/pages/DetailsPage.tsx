import { useEffect, useRef, useState } from 'react';
import { copyText } from '../../utils/clipboard';
import { assets } from '../assets';
import ChimneySmoke from '../components/ChimneySmoke';
import CornerOrnaments from '../components/CornerOrnaments';
import Divider from '../components/Divider';
import Icon from '../components/Icon';
import Layer from '../components/Layer';
import PageShell from '../components/PageShell';
import SceneImage from '../components/SceneImage';
import Sparkles from '../components/Sparkles';
import StringLights from '../components/StringLights';
import { Script, Serif } from '../components/TextLayer';
import { content } from '../content';
import { useSound } from '../hooks/useAudio';

function downloadIcs() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NewYear2027//Invitation//EN',
    'BEGIN:VEVENT',
    'UID:new-year-2027-pine-lodge@wintersplendor.com',
    'DTSTAMP:20261204T120000Z',
    'DTSTART:20261231T190000',
    'DTEND:20270101T010000',
    'SUMMARY:New Year Party 2027 — The Wilson Family',
    'LOCATION:The Pine Lodge Resort\\, 456 Snow Peak Way\\, Aspen',
    'DESCRIPTION:Dinner\\, Live Music\\, Cozy Bonfire & Midnight Celebration!',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'New-Year-Party-2027.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * PAGE 2 — EVENT DETAILS
 * Interactive date (save .ics), time (evening timeline modal), and venue (copy address + open maps).
 */
export default function DetailsPage({ active }: { active: boolean }) {
  const c = content.details;
  const { sparkle } = useSound();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showMapLink, setShowMapLink] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => {
    if (!active) setShowTimeline(false);
    return () => window.clearTimeout(timerRef.current);
  }, [active]);

  const notify = (msg: string) => {
    setFeedback(msg);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setFeedback(null), 2600);
  };

  const handleRowClick = async (icon: string, lines: string[]) => {
    sparkle();
    if (icon === 'calendar') {
      downloadIcs();
      notify('Calendar (.ics) saved!');
    } else if (icon === 'clock') {
      setShowTimeline((v) => !v);
    } else if (icon === 'pin') {
      const ok = await copyText(lines.join(', '));
      setShowMapLink(true);
      notify(ok ? 'Address copied!' : 'Venue selected');
    }
  };

  const rowTops = [119, 134, 146.5];
  const badges: Record<string, string> = {
    calendar: 'Save',
    clock: 'Timeline',
    pin: 'Copy',
  };
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapQuery)}`;

  return (
    <PageShell pageKey="details" active={active} fireworks={0.85}>
      <StringLights top={9} />
      <CornerOrnaments corners={['tl', 'tr']} width={38} />
      {/* cabin among the pines */}
      <Layer depth={1}>
        <SceneImage src={assets.scenes.cabinPath} top={50} height={66} fade="both" position="center 55%" />
        <ChimneySmoke x={64.4} y={82.2} scale={0.72} active={active} />
      </Layer>
      <div className="page-fit">
        <Layer depth={6}>
        <Serif top={30.5} size={5.6} lines={[c.intro]} />
        <Script top={37.5} size={11} lines={[c.scriptTop]} />
        <Script top={53.5} size={11} lines={[c.scriptBottom]} />

        {c.schedule.map((row, i) => (
          <button
            key={row.icon}
            type="button"
            data-no-drag=""
            onClick={() => void handleRowClick(row.icon, [...row.lines])}
            className="interactive-row absolute flex items-center justify-between text-left"
            style={{
              top: `${rowTops[i] ?? 119}cqw`,
              left: '14cqw',
              width: '72cqw',
              padding: '1.6cqw 2.6cqw',
              borderRadius: '2.2cqw',
            }}
          >
            <div className="flex items-center" style={{ gap: '3.6cqw' }}>
              <span className="anim-icon-bob inline-flex" style={{ animationDelay: `${i * 0.45}s` }}>
                <Icon name={row.icon} size="7.2cqw" />
              </span>
              <div className="t-serif" style={{ fontSize: '4.35cqw', lineHeight: 1.22, whiteSpace: 'nowrap' }}>
                {row.lines.map((l, idx) => (
                  <div key={idx}>{l}</div>
                ))}
              </div>
            </div>
            <span
              className="t-caps shrink-0 rounded-full px-[2cqw] py-[0.6cqw]"
              style={{
                fontSize: '2.1cqw',
                letterSpacing: '0.1em',
                color: 'var(--gold-200)',
                background: 'rgba(236, 210, 138, 0.12)',
                border: '0.2cqw solid rgba(236, 210, 138, 0.35)',
              }}
            >
              {badges[row.icon] ?? ''}
            </span>
          </button>
        ))}

        {/* Action feedback & quick map link */}
        <div
          className="absolute inset-x-0 flex items-center justify-center gap-[2.2cqw]"
          style={{ top: '164.5cqw' }}
          data-no-drag=""
        >
          {feedback ? (
            <span
              className="flex items-center gap-[1.2cqw] rounded-full px-[3cqw] py-[0.7cqw] t-caps"
              style={{
                fontSize: '2.35cqw',
                color: 'var(--gold-100)',
                background: 'rgba(13, 33, 68, 0.9)',
                border: '0.25cqw solid rgba(236, 210, 138, 0.55)',
              }}
            >
              <Icon name="check" size="2.8cqw" />
              {feedback}
            </span>
          ) : (
            <span className="t-serif" style={{ fontSize: '2.9cqw', color: 'rgba(243, 223, 160, 0.72)' }}>
              Tap date, time or venue
            </span>
          )}
          {showMapLink && (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sparkle()}
              className="rounded-full px-[2.6cqw] py-[0.7cqw] t-caps no-underline"
              style={{
                fontSize: '2.25cqw',
                color: 'var(--gold-200)',
                background: 'rgba(236, 210, 138, 0.14)',
                border: '0.25cqw solid rgba(236, 210, 138, 0.45)',
              }}
            >
              Open Map ↗
            </a>
          )}
        </div>

        <Divider top={172} />
        <Script top={177} size={8.2} lines={[c.taglineTop]} />
        <Script top={188} size={8.2} lines={[c.taglineBottom]} />
      </Layer>

      {/* Evening Timeline Overlay */}
      {showTimeline && (
        <div
          data-no-drag=""
          className="interactive-panel anim-pop absolute inset-x-[7cqw] z-20 rounded-[3.2cqw] p-[4.5cqw]"
          style={{ top: '96cqw' }}
          role="dialog"
          aria-label="Evening timeline"
        >
          <div className="flex items-center justify-between">
            <span className="gold-fill t-caps" style={{ fontSize: '3.2cqw' }}>
              Evening Schedule
            </span>
            <button
              type="button"
              onClick={() => setShowTimeline(false)}
              className="rounded-full px-[2.4cqw] py-[0.6cqw] t-caps"
              style={{
                fontSize: '2.3cqw',
                border: '0.25cqw solid rgba(236, 210, 138, 0.45)',
                background: 'rgba(236, 210, 138, 0.1)',
                color: 'var(--gold-200)',
              }}
            >
              Close
            </button>
          </div>
          <div className="mt-[3cqw] flex flex-col gap-[2.4cqw]">
            {c.timeline.map((item) => (
              <div
                key={item.time}
                className="flex items-baseline justify-between gap-[2.5cqw] border-b pb-[1.6cqw]"
                style={{ borderColor: 'rgba(236, 210, 138, 0.18)' }}
              >
                <span className="gold-fill t-caps shrink-0" style={{ fontSize: '2.8cqw' }}>
                  {item.time}
                </span>
                <span className="t-serif text-right" style={{ fontSize: '3.6cqw', color: 'var(--cream)' }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>

      <Layer depth={5}>
        <Sparkles
          items={[
            { x: 6, y: 118, size: 3.2, delay: 0 },
            { x: 89, y: 130, size: 3.8, delay: 1.2 },
            { x: 88, y: 160, size: 2.6, delay: 2 },
          ]}
        />
      </Layer>
      <CornerOrnaments corners={['bl', 'br']} width={34} />
    </PageShell>
  );
}
