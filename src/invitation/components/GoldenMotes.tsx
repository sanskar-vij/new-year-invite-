const MOTES = [
  { x: 10, y: 150, size: 1.1, delay: 0, time: 7 },
  { x: 22, y: 176, size: 0.85, delay: 1.6, time: 8.5 },
  { x: 34, y: 132, size: 1.3, delay: 3.1, time: 6.5 },
  { x: 46, y: 188, size: 0.9, delay: 0.7, time: 9 },
  { x: 58, y: 140, size: 1.2, delay: 2.4, time: 7.5 },
  { x: 68, y: 180, size: 0.85, delay: 4.2, time: 8 },
  { x: 80, y: 128, size: 1.15, delay: 1.1, time: 6.8 },
  { x: 90, y: 164, size: 1.25, delay: 3.6, time: 7.8 },
  { x: 16, y: 196, size: 0.95, delay: 5, time: 9.5 },
  { x: 74, y: 108, size: 1.0, delay: 2.1, time: 8.6 },
];

/** Floating golden particles drifting up from the snow (CSS only). Separate from snow and fireworks. */
export default function GoldenMotes() {
  return (
    <>
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="mote"
          style={{
            left: `${m.x}cqw`,
            top: `${m.y}cqw`,
            width: `${m.size}cqw`,
            height: `${m.size}cqw`,
            animationDelay: `${m.delay}s`,
            animationDuration: `${m.time}s`,
          }}
        />
      ))}
    </>
  );
}
