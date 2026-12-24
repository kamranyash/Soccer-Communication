import { BEAR_INK, BEAR_NOSE, BEAR_PATCHES, BEAR_SEAMS, BEAR_VIEWBOX, BEAR_YELLOW } from '@/lib/bear';

/** The Ball Bear. Its ears twitch and it blinks when the logo is hovered. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox={BEAR_VIEWBOX} className={className} fill={BEAR_INK} aria-hidden="true">
      {[20.5, 79.5].map((x) => (
        <g key={x} className="bear-ear">
          <circle cx={x} cy="27.5" r="15" fill={BEAR_YELLOW} />
          <circle cx={x} cy="27.5" r="6.8" />
        </g>
      ))}
      <circle cx="50" cy="57" r="37" fill={BEAR_YELLOW} />
      <path d={BEAR_PATCHES} />
      <g stroke={BEAR_INK} strokeLinecap="round" strokeLinejoin="round">
        <path d={BEAR_NOSE} strokeWidth="3" />
        <path d={BEAR_SEAMS} fill="none" strokeWidth="3.6" />
      </g>
      <g className="bear-eyes">
        <circle cx="33" cy="42.5" r="5" />
        <circle cx="67" cy="42.5" r="5" />
      </g>
    </svg>
  );
}

/** The mark with the name, for dark backgrounds. Both lines are set to one width. */
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`bear-logo inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-11 w-12 shrink-0" />
      <img src="/wordmark.svg" alt="SoCal Open Roster" width={80} height={42} className="h-[2.625rem] w-20" />
    </span>
  );
}
