import { assets } from '../assets';
import { Glow } from './Cutout';

interface Props {
  /** Vertical position in page-width units. */
  top?: number;
}

/** Warm festoon lights on a double swag — its own light layer, separate from the pine branches and the frame. */
export default function StringLights({ top = 1.5 }: Props) {
  return (
    <Glow
      src={assets.lighting.stringLights}
      className="lights-breathe absolute"
      style={{
        top: `${top}cqw`,
        left: '-2cqw',
        width: '104cqw',
        height: '18cqw',
        objectFit: 'cover',
        objectPosition: 'center 48%',
      }}
    />
  );
}
