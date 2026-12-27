/** A small ball, for counting goals and days. Without `on` it's the outline of one still to come. */
export default function BallIcon({ on = true, className = '' }: { on?: boolean; className?: string }) {
  if (!on) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3.2 2.7" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#fff" stroke="#0B1636" strokeWidth="1.5" />
      <g fill="#0B1636">
        <path d="m12 7.7 4.1 3-1.6 4.8h-5L7.900 10.700Z" />
        <path d="M8.900 1.500 12 3.700l3.100-2.200a11 11 0 0 0-6.200 0ZM22.900 10.600l-3.100 2.300 1.100 3.700a11 11 0 0 0 2-6ZM1.100 10.600a11 11 0 0 0 2 6l1.100-3.700ZM17.700 21.400l-1.300-3.600h-3.800M6.300 21.400l1.300-3.600 3.100.1" />
      </g>
      <path d="M12 7.700v-4M16.100 10.700l3.700 2.200M14.500 15.500l2 2.500M9.500 15.500l-2 2.500M7.900 10.700l-3.700 2.200" stroke="#0B1636" strokeWidth="1.300" fill="none" />
    </svg>
  );
}
