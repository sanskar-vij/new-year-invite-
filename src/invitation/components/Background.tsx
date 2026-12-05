/**
 * Midnight-navy starry background (CSS only, no image).
 * The gradient stops are design tokens in index.css (--sky-0 … --sky-4), tuned to the scenes' own night sky.
 */
export default function Background() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, var(--sky-0) 0%, var(--sky-1) 16%, var(--sky-2) 44%, var(--sky-3) 70%, var(--sky-4) 100%)',
        }}
      />
      {/* warm light rising from the snow at the bottom of the card */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(95% 34% at 50% 100%, rgba(255,176,70,0.11), rgba(255,176,70,0) 72%)',
        }}
      />
      {/* soft vignette so the eye stays on the artwork */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(135% 92% at 50% 46%, rgba(0,0,0,0) 58%, rgba(2,6,16,0.5) 100%)',
        }}
      />
    </>
  );
}
