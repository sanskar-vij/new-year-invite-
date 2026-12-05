import type { ReactNode } from 'react';
import Background from './Background';
import Fireworks from './Fireworks';
import GoldBorder from './GoldBorder';
import Layer from './Layer';
import Snowfall from './Snowfall';
import Starfield from './Starfield';

interface Props {
  pageKey: string;
  /** True while this page is on screen — switches its snow and fireworks on. */
  active: boolean;
  /** Fireworks density for this page. */
  fireworks?: number;
  children: ReactNode;
}

/**
 * One invitation page. Supplies the shared, independent base layers every page is built on
 * (navy background → stars → fireworks → …page content… → snow → gold border)
 * and gives the page its fixed card proportions. Everything inside is sized in page-width
 * units (cqw), so the layout is identical on a 360px phone and on a desktop screen.
 */
export default function PageShell({ pageKey, active, fireworks = 1, children }: Props) {
  return (
    <div className="page">
      <Background />
      <Starfield />
      <Layer depth={2}>
        <Fireworks active={active} intensity={fireworks} pageKey={pageKey} />
      </Layer>
      {children}
      <Layer depth={3}>
        <Snowfall active={active} id={`snow-${pageKey}`} />
      </Layer>
      <GoldBorder />
    </div>
  );
}
