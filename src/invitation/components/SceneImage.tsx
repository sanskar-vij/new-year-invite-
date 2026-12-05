interface Props {
  src: string;
  /** Top edge and height, in page-width units. */
  top: number;
  height: number;
  /** Which edges melt into the navy background. */
  fade?: 'top' | 'both';
  /** CSS object-position, chooses the visible part of the artwork. */
  position?: string;
}

const MASKS = {
  // sky becomes see-through at the top so the page's own stars and fireworks show through
  top: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 11%, #000 26%, #000 100%)',
  both:
    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 14%, #000 30%, #000 76%, rgba(0,0,0,0) 100%)',
};

/**
 * Scenery layer (cabin, forest, bonfire). Each scene is its own file and its own layer:
 * move, scale or swap it without touching the background, the text or the ornaments.
 */
export default function SceneImage({ src, top, height, fade = 'top', position = 'center' }: Props) {
  const mask = MASKS[fade];
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className="absolute select-none"
      style={{
        left: 0,
        width: '100cqw',
        top: `${top}cqw`,
        height: `${height}cqw`,
        objectFit: 'cover',
        objectPosition: position,
        WebkitMaskImage: mask,
        maskImage: mask,
      }}
    />
  );
}
