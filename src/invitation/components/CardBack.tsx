import CornerOrnaments from './CornerOrnaments';
import GoldBorder from './GoldBorder';

const PATTERN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><g fill='none' stroke='%23e3bf68' stroke-width='1.1' stroke-linecap='round'><path d='M20 9v22M9 20h22M12.2 12.2l15.6 15.6M27.8 12.2 12.2 27.8'/></g></svg>\")";

/** The reverse side of a page — what you glimpse while a page turns. */
export default function CardBack() {
  return (
    <div className="page" style={{ background: 'linear-gradient(165deg, #0c1d3f 0%, #071229 100%)' }}>
      <div className="absolute inset-0" style={{ backgroundImage: PATTERN, backgroundSize: '22cqw 22cqw', opacity: 0.1 }} />
      <GoldBorder />
      <CornerOrnaments corners={['tl', 'tr', 'bl', 'br']} width={30} />
      <div className="absolute inset-x-0 text-center" style={{ top: '92cqw' }}>
        <div
          className="gold-fill"
          style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '17cqw', lineHeight: 1, letterSpacing: '0.05em' }}
        >
          2027
        </div>
        <div className="gold-fill t-script" style={{ fontSize: '9cqw', lineHeight: 1.3 }}>
          New Year Party
        </div>
      </div>
    </div>
  );
}
