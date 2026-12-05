import { useCallback } from 'react';
import { assets } from '../assets';
import ChimneySmoke from '../components/ChimneySmoke';
import CornerOrnaments from '../components/CornerOrnaments';
import { emitGrandFinale } from '../components/Fireworks';
import GoldenMotes from '../components/GoldenMotes';
import GlitterYear from '../components/GlitterYear';
import Lanterns from '../components/Lanterns';
import Layer from '../components/Layer';
import PageShell from '../components/PageShell';
import PineBranches from '../components/PineBranches';
import SceneImage from '../components/SceneImage';
import Sparkles from '../components/Sparkles';
import StringLights from '../components/StringLights';
import { Caps, Display, Script } from '../components/TextLayer';
import { content } from '../content';
import { useSound } from '../hooks/useAudio';

/**
 * PAGE 1 — WELCOME COVER
 * Layers, back to front: navy starry background · fireworks · cabin scene · floating golden particles ·
 * live countdown · interactive 3D "2027" · pine branches · string lights · headings · sparkles ·
 * corner ornaments · interactive lanterns.
 */
export default function WelcomePage({ active, settled = true }: { active: boolean; settled?: boolean }) {
  const c = content.cover;
  const { sealBreak } = useSound();

  const handleCelebrateYear = useCallback(() => {
    sealBreak();
    emitGrandFinale('cover');
  }, [sealBreak]);

  return (
    <PageShell pageKey="cover" active={active}>
      {/* snowy cabin */}
      <Layer depth={1}>
        <SceneImage src={assets.scenes.cabinHero} top={40} height={182} position="center 0%" />
        <ChimneySmoke x={65.9} y={115.2} scale={1.15} active={active} />
      </Layer>
      {/* floating golden particles */}
      <Layer depth={4}>
        <GoldenMotes />
      </Layer>
      {/* foreground typography & interactive year scaled to stay within short mobile screens */}
      <div className="page-fit">
        {/* 3D golden year turning 2026 -> 2027; tap to replay & burst fireworks */}
        <Layer depth={7}>
          <GlitterYear
            top={169}
            size={30}
            fromText="2026"
            text={c.year}
            settled={settled}
            onCelebrate={handleCelebrateYear}
            onTurnComplete={handleCelebrateYear}
          />
        </Layer>
        {/* headings */}
        <Layer depth={6}>
          <Caps top={31} size={3.3} lines={[c.kicker]} className="anim-float-soft" />
          <Display top={35.5} size={13} lines={[c.title]} className="anim-title-glow" />
          <Script top={50} size={19} lines={[c.script]} className="anim-float-soft" />
          <Caps top={75} size={3.2} lines={[...c.subtitle]} lineHeight={1.55} />
        </Layer>
      </div>
      {/* pine branches, then the lights hanging in front of them */}
      <PineBranches />
      <StringLights top={1.5} />
      {/* sparkles */}
      <Layer depth={5}>
        <Sparkles
          items={[
            { x: 5, y: 150, size: 4.2, delay: 0 },
            { x: 90, y: 142, size: 5.2, delay: 0.8 },
            { x: 85, y: 168, size: 3, delay: 1.6 },
            { x: 12, y: 174, size: 2.6, delay: 2.2 },
            { x: 48, y: 100, size: 2.4, delay: 1.1 },
          ]}
        />
      </Layer>
      {/* bottom corner ornaments … */}
      <CornerOrnaments corners={['bl', 'br']} width={34} />
      {/* … and interactive lanterns standing in front of them */}
      <Lanterns pageKey="cover" />
    </PageShell>
  );
}
