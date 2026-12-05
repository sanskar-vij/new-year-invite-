/** Shared metallic gradient used by every gold SVG icon. Rendered once per stage. */
export default function GoldDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden="true">
      <defs>
        <linearGradient id="gold-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf3cf" />
          <stop offset="0.48" stopColor="#e3bf68" />
          <stop offset="1" stopColor="#a67a28" />
        </linearGradient>
      </defs>
    </svg>
  );
}
