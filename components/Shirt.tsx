export type Kit = { body: string; sleeve: string; number: string };

export const HOME_KIT: Kit = { body: '#FFFFFF', sleeve: '#1A56DB', number: '#0B1636' };
export const KEEPER_KIT: Kit = { body: '#FF6F9C', sleeve: '#E0437A', number: '#0B1636' };

const BODY = 'M22 9 36 4c3 7 25 7 28 0l14 5v83c0 3-2 5-5 5H27c-3 0-5-2-5-5Z';
const LEFT = 'M22 9 5 24c-2 2-3 4-2 7l5 14c1 2 3 3 5 2l9-4Z';
const RIGHT = 'M78 9l17 15c2 2 3 4 2 7l-5 14c-1 2-3 3-5 2l-9-4Z';

/** A numbered shirt. Without a kit it's an empty spot: just the outline. */
export default function Shirt({
  number,
  kit,
  className,
}: {
  number?: number | string | null;
  kit?: Kit;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {kit ? (
        <>
          <path d={LEFT} fill={kit.sleeve} />
          <path d={RIGHT} fill={kit.sleeve} />
          <path d={BODY} fill={kit.body} />
          <path d="M36 4c3 7 25 7 28 0l5 1.8c-5 11-33 11-38 0Z" fill={kit.sleeve} />
          <path d="M66 14v83h7c3 0 5-2 5-5V9.5Z" fill="#0B1636" opacity=".1" />
        </>
      ) : (
        <path
          d="M22 9 5 24c-2 2-3 4-2 7l5 14c1 2 3 3 5 2l9-4v49c0 3 2 5 5 5h46c3 0 5-2 5-5V43l9 4c2 1 4 0 5-2l5-14c1-3 0-5-2-7L78 9 64 4c-3 7-25 7-28 0Z"
          fill="#FFD43B"
          fillOpacity=".3"
          stroke="#FFD43B"
          strokeWidth="4.5"
          strokeDasharray="8 5"
          strokeLinejoin="round"
        />
      )}
      {number != null && (
        <text
          x="50"
          y="73"
          textAnchor="middle"
          fontSize="50"
          fontWeight="800"
          letterSpacing="-1"
          fill={kit ? kit.number : '#FFF3C4'}
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          {number}
        </text>
      )}
    </svg>
  );
}
