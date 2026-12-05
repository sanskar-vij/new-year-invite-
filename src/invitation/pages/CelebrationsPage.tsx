import { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';
import { assets } from '../assets';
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

  return (
    <PageShell pageKey="celebrations" active={active} fireworks={0.85}>
      <StringLights top={9} />
      <CornerOrnaments corners={['tl', 'tr']} width={38} />
      {/* bonfire on the snow */}
      <Layer depth={1}>
        <SceneImage src={assets.scenes.bonfire} top={156} height={66} position="center bottom" />
      </Layer>
      <div className="page-fit">
        <Layer depth={6}>
        <Script top={27} size={12.5} lines={[c.title]} />
        <Divider top={48} />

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
                top: `${53 + i * 14.8}cqw`,
                left: '14cqw',
                width: '72cqw',
                padding: '1.3cqw 2.6cqw',
                borderRadius: '2.2cqw',
              }}
            >
              <div className="flex items-center" style={{ gap: '4cqw' }}>
                <span
                  className="anim-icon-bob inline-flex"
                  style={{ animationDelay: `${i * 0.35}s` }}
                >
                  <Icon name={item.icon} size="8.2cqw" />
                </span>
                <div className="t-serif" style={{ fontSize: '4.65cqw', lineHeight: 1.18, whiteSpace: 'nowrap' }}>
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

        <Divider top={131} />

        {activeItem ? (
          <div
            data-no-drag=""
            className="interactive-panel anim-pop absolute inset-x-[9cqw] rounded-[3cqw] p-[3.6cqw]"
            style={{ top: '136cqw' }}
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
            <Script top={136} size={6.6} lines={[...c.message]} lineHeight={1.38} />
            <div className="absolute inset-x-0 text-center" style={{ top: '167.5cqw' }}>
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
      <CornerOrnaments corners={['bl', 'br']} width={34} />
    </PageShell>
  );
}
