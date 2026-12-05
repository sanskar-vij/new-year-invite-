/**
 * Starry sky — three tiled CSS star layers twinkling at different speeds,
 * plus delicate shooting stars gliding across the midnight sky.
 */
export default function Starfield() {
  return (
    <>
      <div className="stars-a" />
      <div className="stars-b" />
      <div className="stars-c" />
      <span className="shooting-star shooting-star-a" aria-hidden="true" />
      <span className="shooting-star shooting-star-b" aria-hidden="true" />
    </>
  );
}
