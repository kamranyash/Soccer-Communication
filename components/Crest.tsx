import { regionByName } from '@/lib/options';

const SMALL_WORDS = /^(the|of|and|de|la)$/i;

/** Initials on a plain shield. Stands in for a photo; it is not a club's real badge. */
export default function Crest({ name, region, className }: { name: string; region?: string | null; className?: string }) {
  const letters = name
    .split(/[\s-]+/)
    .filter((word) => word && !SMALL_WORDS.test(word))
    .slice(0, 3)
    .map((word) => (/^[A-Z]{2,3}$/.test(word) ? word : word[0].toUpperCase()))
    .join('')
    .slice(0, 3);
  const kit = regionByName(region)?.kit;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M50 3c14 8 28 10 41 9v36c0 24-16 39-41 49C25 87 9 72 9 48V12c13 1 27-1 41-9Z" fill="#fff" />
      <path d="M50 10c12 6 24 8.5 35 8.2V48c0 20-13 33-35 42.5C28 81 15 68 15 48V18.2C26 18.5 38 16 50 10Z" fill={kit?.body ?? '#1A56DB'} />
      <path d="M15 48V18.2C26 18.5 38 16 50 10v80.5C28 81 15 68 15 48Z" fill="#0B1636" opacity=".12" />
      <text
        x="50"
        y={letters.length > 2 ? 60 : 62}
        textAnchor="middle"
        fontSize={letters.length > 2 ? 34 : 42}
        fontWeight="800"
        fill={kit?.number ?? '#fff'}
        style={{ fontFamily: 'var(--font-franklin), sans-serif' }}
      >
        {letters}
      </text>
    </svg>
  );
}
