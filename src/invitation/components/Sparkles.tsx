export interface Sparkle {
  /** Position and size in page-width units. */
  x: number;
  y: number;
  size: number;
  delay?: number;
}

const STAR =
  'M12 0c.7 7.2 4.8 11.3 12 12-7.2.7-11.3 4.8-12 12-.7-7.2-4.8-11.3-12-12C7.2 11.3 11.3 7.2 12 0Z';

/** Four-point golden sparkles (SVG), each twinkling on its own clock. Pass any list of positions. */
export default function Sparkles({ items }: { items: Sparkle[] }) {
  return (
    <>
      {items.map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="sparkle"
          aria-hidden="true"
          style={{
            left: `${s.x}cqw`,
            top: `${s.y}cqw`,
            width: `${s.size}cqw`,
            height: `${s.size}cqw`,
            animationDelay: `${s.delay ?? i * 0.45}s`,
          }}
        >
          <path d={STAR} fill="#f8e7b3" />
        </svg>
      ))}
    </>
  );
}
