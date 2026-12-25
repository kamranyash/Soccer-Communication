import { useId } from 'react';

export type Kit = { body: string; sleeve: string; number: string };

export const HOME_KIT: Kit = { body: '#FFFFFF', sleeve: '#1A56DB', number: '#0B1636' };
export const KEEPER_KIT: Kit = { body: '#FF6F9C', sleeve: '#E0437A', number: '#0B1636' };

const BODY = 'M34 7.5C29 10 24 12 19.5 14C21 28 24.5 40 24.5 52L23 94C40 98.5 60 98.5 77 94L75.5 52C75.5 40 79 28 80.5 14C76 12 71 10 66 7.5C60 15.5 40 15.5 34 7.5Z';
const LEFT = 'M19.5 14C12.5 18.5 6 31 2.5 43C7.5 48 15 50.5 21.5 49.5C23.5 45 24 41 23.5 36C22.5 28 21 21 19.5 14Z';
const RIGHT = 'M80.5 14C87.5 18.5 94 31 97.5 43C92.5 48 85 50.5 78.5 49.5C76.5 45 76 41 76.5 36C77.5 28 79 21 80.5 14Z';
const COLLAR = 'M34 7.5C40 15.5 60 15.5 66 7.5L62.5 5.8C57 11.5 43 11.5 37.5 5.8Z';
const OUTLINE = 'M34 7.5C29 10 24 12 19.5 14C12.5 18.5 6 31 2.5 43C7.5 48 15 50.5 21.5 49.5L24.3 46L23 94C40 98.5 60 98.5 77 94L75.7 46L78.5 49.5C85 50.5 92.5 48 97.5 43C94 31 87.5 18.5 80.5 14C76 12 71 10 66 7.5C60 15.5 40 15.5 34 7.5Z';

/** A numbered jersey with the light from the upper left. Without a kit it's an empty spot: just the outline. */
export default function Shirt({
  number,
  name,
  kit,
  className,
}: {
  number?: number | string | null;
  /** Printed above the number, as on the back of a match shirt. */
  name?: string;
  kit?: Kit;
  className?: string;
}) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {kit ? (
        <>
          <defs>
            <linearGradient id={`${id}l`}>
              <stop stopOpacity=".2" />
              <stop offset=".22" stopOpacity="0" />
              <stop offset=".62" stopOpacity=".03" />
              <stop offset="1" stopOpacity=".34" />
            </linearGradient>
            <clipPath id={`${id}c`}>
              <path d={OUTLINE} />
            </clipPath>
            <filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" />
            </filter>
          </defs>
          <path d={LEFT} fill={kit.sleeve} />
          <path d={RIGHT} fill={kit.sleeve} />
          <path d={BODY} fill={kit.body} />
          {name && (
            <text
              x="50"
              y="31"
              textAnchor="middle"
              fontSize={Math.min(8.5, 72 / name.length)}
              fontWeight="800"
              letterSpacing=".1"
              fill={kit.number}
              style={{ fontFamily: 'var(--font-franklin), sans-serif' }}
            >
              {name.toUpperCase()}
            </text>
          )}
          {number != null && (
            <text
              x={name ? 49 : 50}
              y={name ? 71 : 65}
              textAnchor="middle"
              fontSize={(String(number).length > 1 ? 38 : 42) + (name && String(number).length < 2 ? 6 : 0)}
              fontWeight="800"
              letterSpacing="-2"
              fill={kit.number}
              style={{ fontFamily: 'var(--font-franklin), sans-serif' }}
            >
              {number}
            </text>
          )}
          <g clipPath={`url(#${id}c)`}>
            <path d={OUTLINE} fill={`url(#${id}l)`} />
            {/* Creases where cloth pulls from the arms and gathers at the hem */}
            <g filter={`url(#${id}b)`} fill="none" strokeLinecap="round">
              <path
                d="M24 37C31 42 37 51 39 61M25 47C30 53 32 60 33 70M76 37C69 42 64 50 61 60M75 47C70 54 68 62 67 73M36 97C38 87 37 79 35 72M58 98C57 88 59 80 63 73M9 45C11 38 14 32 18 27M91 45C89 38 86 32 82 27"
                stroke="#000"
                strokeOpacity=".22"
                strokeWidth="2.2"
              />
              <path
                d="M28 38C35 43 41 52 43 62M72 39C66 44 62 51 58 61M40 97C42 88 41 80 39 73M20 15C21.5 27 25 38 25 50M80 15C78.5 27 75 38 75 50"
                stroke="#fff"
                strokeOpacity=".5"
                strokeWidth="1.6"
              />
            </g>
          </g>
          <path d={COLLAR} fill={kit.sleeve} />
          <path d="M37.5 5.8C43 11.5 57 11.5 62.5 5.8C57 8.3 43 8.3 37.5 5.8Z" opacity=".45" />
        </>
      ) : (
        <>
          <path d={OUTLINE} fill="#0B1636" fillOpacity=".35" stroke="#FFD43B" strokeWidth="3" strokeDasharray="7 5" strokeLinejoin="round" />
          {number != null && (
            <text x="50" y="65" textAnchor="middle" fontSize="40" fontWeight="800" letterSpacing="-2" fill="#FFD43B" style={{ fontFamily: 'var(--font-franklin), sans-serif' }}>
              {number}
            </text>
          )}
        </>
      )}
    </svg>
  );
}
