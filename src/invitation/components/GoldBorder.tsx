interface Props {
  /** Distance from the card edge, in page-width units. */
  inset?: number;
}

/** Thin double gold frame that runs around every page. Independent from the corner ornaments. */
export default function GoldBorder({ inset = 2.2 }: Props) {
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        inset: `${inset}cqw`,
        border: '0.3cqw solid rgba(230,196,110,0.92)',
        boxShadow:
          'inset 0 0 0 0.28cqw rgba(7,16,34,0.95), inset 0 0 0 0.56cqw rgba(230,196,110,0.5), 0 0 1.4cqw rgba(230,196,110,0.18)',
      }}
    />
  );
}
