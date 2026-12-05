import { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';
import { assets } from '../assets';
import BonfireEffect from '../components/BonfireEffect';
import CornerOrnaments from '../components/CornerOrnaments';
import Divider from '../components/Divider';
import { emitFireworkBurst } from '../components/Fireworks';
import Icon from '../components/Icon';
import Layer from '../components/Layer';
import PageShell from '../components/PageShell';
import SceneImage from '../components/SceneImage';
import Sparkles from '../components/Sparkles';
import StringLights from '../components/StringLights';
import { Script } from '../components/TextLayer';
import { content } from '../content';
import { useSound } from '../hooks/useAudio';
import { lerp, useStageSize } from '../hooks/usePageSize';

const FAV_STORAGE_KEY = 'ny2027-fav-activities';

function loadFavs(): string[] {
  try {
    const raw = window.localStorage.getItem(FAV_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * PAGE 3 — CELEBRATIONS
 * Interactive celebration rows: tap any activity to view its schedule highlight and mark favorites.
 */
export default function CelebrationsPage({ active }: { active: boolean }) {
  const c = content.celebrations;
  const { sparkle } = useSound();
  const { compact: t } = useStageSize();
  const [selected, setSelected] = useState<number | null>(null);
  const [favs, setFavs] = useState<string[]>(loadFavs);

  useEffect(() => {
    if (!active) setSelected(null);
  }, [active]);

  const toggleSelect = (index: number) => {
    sparkle();
    setSelected((prev) => {
      const next = prev === index ? null : index;
      if (next !== null) emitFireworkBurst(0.5, 0.22, 'celebrations', 0.72);
      return next;
    });
  };

  const toggleFav = (icon: string) => {
    sparkle();
    setFavs((prev) => {
      const exists = prev.includes(icon);
      const next = exists ? prev.filter((k) => k !== icon) : [...prev, icon];
      if (!exists) emitFireworkBurst(0.5, 0.3, 'celebrations', 0.85);
      try {
        window.localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore storage errors */
      }
      return next;
    });
  };

  const activeItem = selected !== null ? c.activities[selected] : null;
  const lightsTop = lerp(9, 2.5, t);
  const topCornerW = lerp(38, 30, t);
  const bottomCornerW = lerp(34, 25, t);
  const titleTop = lerp(27, 19.5, t);
  const titleSize = lerp(12.5, 11, t);
  const divider1Top = lerp(48, 37, t);
  const row0Top = lerp(53, 41, t);
  const rowStep = lerp(14.8, 12.8, t);
  const divider2Top = row0Top + 4 * rowStep + lerp(18.8, 15.2, t);
  const panelTop = divider2Top + lerp(5, 4.2, t);
  const hintTop = divider2Top + lerp(36.5, 31.5, t);
  const bonfireHeight = lerp(66, 52, t);

  return (
    <PageShell pageKey="celebrations" active={active} fireworks={0.85}>
      <StringLights top={lightsTop} />
      <CornerOrnaments corners={['tl', 'tr']} width={topCornerW} />
      {/* bonfire anchored at the bottom with live dancing flames & rising embers */}
      <Layer depth={1}>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{ height: `${bonfireHeight}cqw` }}
        >
          <SceneImage src={assets.scenes.bonfire} top={0} height={bonfireHeight} position="center bottom" />
          <BonfireEffect height={bonfireHeight} active={active} />
        </div>
      </Layer>
      <div className="page-fit">
        <Layer depth={6}>
        <Script top={titleTop} size={titleSize} lines={[c.title]} />
        <Divider top={divider1Top} />

        {c.activities.map((item, i) => {
          const isSelected = selected === i;
          const isFav = favs.includes(item.icon);
          return (
            <button
              key={item.icon}
              type="button"
              data-no-drag=""
              onClick={() => toggleSelect(i)}
              aria-expanded={isSelected}
              className={cn(
                'interactive-row absolute flex items-center justify-between text-left',
                isSelected && 'is-selected',
              )}
              style={{
                top: `${row0Top + i * rowStep}cqw`,
                left: '11cqw',
                width: '78cqw',
                padding: `${lerp(1.3, 1.0, t)}cqw 2.4cqw`,
                borderRadius: '2.2cqw',
              }}
            >
              <div className="flex items-center" style={{ gap: '3.6cqw' }}>
                <span
                  className="anim-icon-bob inline-flex"
                  style={{ animationDelay: `${i * 0.35}s` }}
                >
                  <Icon name={item.icon} size="8.2cqw" />
                </span>
                <div className="t-serif" style={{ fontSize: '4.25cqw', lineHeight: 1.18, whiteSpace: 'nowrap' }}>
                  {item.lines.map((l, idx) => (
                    <div key={idx}>{l}</div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-[1.6cqw]">
                {isFav && <Icon name="heart" size="3.6cqw" className="anim-heart-pop" />}
                <span
                  className="t-caps rounded-full px-[1.8cqw] py-[0.5cqw]"
                  style={{
                    fontSize: '2cqw',
                    color: isSelected ? 'var(--gold-100)' : 'rgba(243, 223, 160, 0.72)',
                    background: isSelected ? 'rgba(236, 210, 138, 0.22)' : 'rgba(236, 210, 138, 0.08)',
                    border: '0.2cqw solid rgba(236, 210, 138, 0.3)',
                  }}
                >
                  {item.time.split(' ')[0]}
                </span>
              </div>
            </button>
          );
        })}

        <Divider top={divider2Top} />

        {activeItem ? (
          <div
            data-no-drag=""
            className="interactive-panel anim-pop absolute inset-x-[9cqw] rounded-[3cqw] p-[3.6cqw]"
            style={{ top: `${panelTop}cqw` }}
          >
            <div className="flex items-center justify-between gap-[2cqw]">
              <div className="flex items-center gap-[2.2cqw]">
                <Icon name={activeItem.icon} size="5.5cqw" />
                <div>
                  <div className="gold-fill t-caps" style={{ fontSize: '2.8cqw' }}>
                    {activeItem.lines.join(' ')}
                  </div>
                  <div className="t-serif" style={{ fontSize: '2.9cqw', color: 'var(--gold-200)' }}>
                    {activeItem.time}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full px-[2.2cqw] py-[0.5cqw] t-caps"
                style={{
                  fontSize: '2.1cqw',
                  border: '0.2cqw solid rgba(236, 210, 138, 0.4)',
                  color: 'var(--gold-200)',
                  background: 'rgba(236, 210, 138, 0.08)',
                }}
              >
                Close
              </button>
            </div>
            <p className="t-serif mt-[2cqw] mb-0" style={{ fontSize: '3.5cqw', lineHeight: 1.38 }}>
              {activeItem.detail}
            </p>
            <div className="mt-[2.4cqw] flex items-center justify-between">
              <button
                type="button"
                onClick={() => toggleFav(activeItem.icon)}
                aria-pressed={favs.includes(activeItem.icon)}
                className="flex items-center gap-[1.5cqw] rounded-full px-[3cqw] py-[1cqw] t-caps"
                style={{
                  fontSize: '2.3cqw',
                  background: favs.includes(activeItem.icon)
                    ? 'rgba(236, 210, 138, 0.25)'
                    : 'rgba(236, 210, 138, 0.1)',
                  border: '0.25cqw solid rgba(236, 210, 138, 0.55)',
                  color: 'var(--gold-100)',
                }}
              >
                <Icon name="heart" size="3.2cqw" />
                <span>{favs.includes(activeItem.icon) ? 'Excited!' : 'Count Me In'}</span>
              </button>
              <span className="t-serif" style={{ fontSize: '2.8cqw', color: 'rgba(243, 223, 160, 0.72)' }}>
                {favs.length} {favs.length === 1 ? 'favorite' : 'favorites'} picked
              </span>
            </div>
          </div>
        ) : (
          <>
            <Script top={panelTop} size={lerp(6.6, 5.8, t)} lines={[...c.message]} lineHeight={1.38} />
            <div className="absolute inset-x-0 text-center" style={{ top: `${hintTop}cqw` }}>
              <span className="t-serif" style={{ fontSize: '2.9cqw', color: 'rgba(243, 223, 160, 0.72)' }}>
                Tap any celebration above to preview
              </span>
            </div>
          </>
        )}
      </Layer>
      </div>
      <Layer depth={5}>
        <Sparkles
          items={[
            { x: 7, y: 38, size: 4.6, delay: 0 },
            { x: 88, y: 52, size: 5.4, delay: 0.9 },
            { x: 5, y: 76, size: 3.2, delay: 1.7 },
            { x: 90, y: 92, size: 4, delay: 2.3 },
            { x: 8, y: 114, size: 3.6, delay: 0.5 },
            { x: 87, y: 128, size: 3, delay: 1.4 },
            { x: 93, y: 30, size: 2.6, delay: 2.8 },
          ]}
        />
      </Layer>
      <CornerOrnaments corners={['bl', 'br']} width={bottomCornerW} />
    </PageShell>
  );
}
