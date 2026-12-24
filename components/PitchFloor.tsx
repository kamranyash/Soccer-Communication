import { PITCH_LINES, PITCH_STRIPES } from '@/lib/pitch';

/** The pitch, seen from behind our own goal. Fills its parent. */
export default function PitchFloor() {
  return (
    <svg
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="turf-light" x2="0" y2="1">
          <stop stopColor="#FFD79A" stopOpacity=".32" />
          <stop offset=".3" stopColor="#FFE9B0" stopOpacity=".06" />
          <stop offset="1" stopColor="#06351C" stopOpacity=".42" />
        </linearGradient>
      </defs>
      <path d="M0 0H1000V1000H0Z" fill="#1F9150" />
      <path d={PITCH_STRIPES} fill="#2AA45D" />
      <path d="M0 0H1000V1000H0Z" fill="url(#turf-light)" />
      <path d={PITCH_LINES} fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
