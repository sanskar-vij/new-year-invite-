interface Props {
  /** Top edge, in page-width units. */
  top: number;
  /** Frame width in page-width units. */
  width?: number;
}

/**
 * Ornamental RSVP frame (SVG): double rule, outer corner brackets, inner curls and centre diamonds.
 * The "RSVP" heading is a separate text layer placed on top of it.
 */
export default function RsvpFrame({ top, width = 64 }: Props) {
  const height = (width * 110) / 320;
  return (
    <div
      className="absolute"
      style={{
        left: '50%',
        top: `${top}cqw`,
        width: `${width}cqw`,
        height: `${height}cqw`,
        transform: 'translateX(-50%)',
      }}
    >
      <svg
        viewBox="0 0 320 110"
        className="rsvp-frame-glow absolute inset-0"
        style={{ width: '100%', height: '100%' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rsvp-gold-h" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b48a35" />
            <stop offset="0.5" stopColor="#f8e7b3" />
            <stop offset="1" stopColor="#b48a35" />
          </linearGradient>
        </defs>
        <rect x="16" y="12" width="288" height="86" rx="5" fill="none" stroke="url(#rsvp-gold-h)" strokeWidth="2.2" />
        <rect x="23" y="19" width="274" height="72" rx="3" fill="none" stroke="url(#rsvp-gold-h)" strokeWidth="0.9" opacity="0.75" />
        <path
          d="M4 30V12a8 8 0 0 1 8-8h18M290 4h18a8 8 0 0 1 8 8v18M316 80v18a8 8 0 0 1-8 8h-18M30 106H12a8 8 0 0 1-8-8V80"
          fill="none"
          stroke="url(#rsvp-gold-h)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M30 44c0-9 5-14 14-14M290 44c0-9-5-14-14-14M30 66c0 9 5 14 14 14M290 66c0 9-5 14-14 14"
          fill="none"
          stroke="#e8cc7d"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="30" cy="30" r="2.2" fill="#f8e7b3" />
        <circle cx="290" cy="30" r="2.2" fill="#f8e7b3" />
        <circle cx="30" cy="80" r="2.2" fill="#f8e7b3" />
        <circle cx="290" cy="80" r="2.2" fill="#f8e7b3" />
        <path d="M160 0.5l4.5 6-4.5 6-4.5-6zM160 97.5l4.5 6-4.5 6-4.5-6z" fill="#f8e7b3" />
      </svg>
    </div>
  );
}
