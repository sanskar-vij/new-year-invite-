import Icon from './Icon';

interface Props {
  /** Vertical centre, in page-width units. */
  top: number;
  width?: number;
}

/** Golden divider: dot — line — snowflake — line — dot. Used between sections, independent of any text. */
export default function Divider({ top, width = 58 }: Props) {
  return (
    <div
      className="absolute flex items-center"
      style={{
        left: '50%',
        top: `${top}cqw`,
        width: `${width}cqw`,
        transform: 'translate(-50%, -50%)',
        gap: '2.2cqw',
      }}
    >
      <span className="divider-dot" />
      <span className="divider-line" style={{ backgroundImage: 'linear-gradient(90deg, rgba(232,204,125,0), #e8cc7d)' }} />
      <Icon name="snowflake" size="4.6cqw" tone="gold" className="divider-snowflake" />
      <span className="divider-line" style={{ backgroundImage: 'linear-gradient(90deg, #e8cc7d, rgba(232,204,125,0))' }} />
      <span className="divider-dot" />
    </div>
  );
}
