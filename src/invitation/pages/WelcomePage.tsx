import { useCallback } from 'react';
import { assets } from '../assets';
import ChimneySmoke from '../components/ChimneySmoke';
import CornerOrnaments from '../components/CornerOrnaments';
import { emitGrandFinale } from '../components/Fireworks';
import GoldenMotes from '../components/GoldenMotes';
import GlitterYear from '../components/GlitterYear';
import Layer from '../components/Layer';
import PageShell from '../components/PageShell';
import PineBranches from '../components/PineBranches';
import SceneImage from '../components/SceneImage';
import Sparkles from '../components/Sparkles';
import StringLights from '../components/StringLights';
import { Caps, Display, Script } from '../components/TextLayer';
import { content } from '../content';
import { useSound } from '../hooks/useAudio';
import { lerp, useStageSize } from '../hooks/usePageSize';

/**
 * PAGE 1 — WELCOME COVER
 * Layers match vertically across viewport heights so headings, cabin, chimney smoke,
 * and 2026 -> 2027 flip never collide.
 */
export default function WelcomePage({ active, settled = true }: { active: boolean; settled?: boolean }) {
  const c = content.cover;
  const { sealBreak } = useSound();
  const { compact: t } = useStageSize();

  const handleCelebrateYear = useCallback(() => {
    sealBreak();
    emitGrandFinale('cover');
  }, [sealBreak]);

  const lightsTop = lerp(1.5, 0.5, t);
  const pineWidth = lerp(66, 54, t);
  const sceneTop = lerp(40, 14, t);
  const kickerTop = lerp(31, 21.5, t);
  const titleTop = lerp(35.5, 25.5, t);
  const titleSize = lerp(13, 11.6, t);
  const scriptTop = lerp(50, 38.5, t);
  const scriptSize = lerp(19, 16.6, t);
  const subtitleTop = lerp(75, 59, t);
  const yearTop = lerp(166, 134, t);
  const yearSize = lerp(30, 26, t);

  return (
    <PageShell pageKey="cover" active={active}>
      {/* snowy cabin, warm fireplace windows & locked chimney smoke */}
      <Layer depth={1}>
        <div className="pointer-events-none absolute left-0 w-full" style={{ top: `${sceneTop}cqw`, height: '182cqw' }}>
          <SceneImage src={assets.scenes.cabinHero} top={0} height={182} position="center 0%" />
          <span
            aria-hidden="true"
            className="glow-screen hearth-glow pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: '44%', top: '111cqw', width: '48cqw', height: '32cqw' }}
          />
          <ChimneySmoke x={65.9} y={75.2} scale={1.15} active={active} />
        </div>
      </Layer>
      {/* floating golden particles */}
      <Layer depth={4}>
        <GoldenMotes />
      </Layer>
      {/* foreground typography & interactive year */}
      <div className="page-fit">
        {/* 3D golden year turning 2026 -> 2027; tap to replay & burst fireworks */}
        <Layer depth={7}>
          <GlitterYear
            top={yearTop}
            size={yearSize}
            fromText="2026"
            text={c.year}
            settled={active && settled}
            onCelebrate={handleCelebrateYear}
            onTurnComplete={handleCelebrateYear}
          />
        </Layer>
        {/* headings */}
        <Layer depth={6}>
          <Caps top={kickerTop} size={lerp(3.3, 3.0, t)} lines={[c.kicker]} className="anim-float-soft" />
          <Display top={titleTop} size={titleSize} lines={[c.title]} className="anim-title-glow" />
          <Script top={scriptTop} size={scriptSize} lines={[c.script]} className="anim-float-soft" />
          <Caps top={subtitleTop} size={lerp(3.2, 3.0, t)} lines={[...c.subtitle]} lineHeight={1.55} />
        </Layer>
      </div>
      {/* pine branches, then the lights hanging in front of them */}
      <PineBranches width={pineWidth} />
      <StringLights top={lightsTop} />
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
      {/* bottom corner ornaments */}
      <CornerOrnaments corners={['bl', 'br']} width={lerp(34, 24, t)} />
    </PageShell>
  );
}
