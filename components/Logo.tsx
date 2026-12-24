/** A shirt in sunset colors. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="3 3 58 58" className={className} aria-hidden="true">
      <clipPath id="logo-shirt">
      <path d="M20 7.5 26 5c2.6 3.6 9.4 3.6 12 0l6 2.5 3 8V56c0 2-1.3 3.3-3.3 3.3H20.3c-2 0-3.3-1.3-3.3-3.3V15.5Z" />
      </clipPath>
      <path fill="#FFD43B" d="M20 7.5 6.6 16.3c-1.8 1.2-2.5 2.9-1.9 4.9l3.8 11.6c.6 1.8 2.2 2.6 4 2l5.5-2V15.5ZM44 7.5 57.4 16.3c1.8 1.2 2.5 2.9 1.9 4.9l-3.8 11.6c-.6 1.8-2.2 2.6-4 2l-5.5-2V15.5Z" />
      <path fill="#FF8147" d="M7.3 29.2l10.7-4v7.6l-5.5 2c-1.8.6-3.4-.2-4-2ZM56.7 29.2l-10.7-4v7.6l5.5 2c1.8.6 3.4-.2 4-2Z" />
      <g clipPath="url(#logo-shirt)">
      <path fill="#FFD43B" d="M0 0h64v23H0Z" />
      <path fill="#FFAE35" d="M0 23h64v9H0Z" />
      <path fill="#FF8147" d="M0 32h64v9H0Z" />
      <path fill="#F0525E" d="M0 41h64v9H0Z" />
      <path fill="#A63C92" d="M0 50h64v14H0Z" />
      </g>
      <path fill="#A63C92" d="M23.5 6 26 5c2.6 3.6 9.4 3.6 12 0l2.5 1c-3.4 7.2-13.6 7.2-17 0Z" />
      <path d="M18 32.5V16.5M46 32.5V16.5" stroke="#0B1636" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** The mark with the name, for dark backgrounds. */
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-[2.625rem] w-[2.625rem] shrink-0" />
      <span className="font-display text-[1.375rem] font-extrabold uppercase leading-[0.88] text-white">
        <span className="block text-socal-bib">SoCal</span>
        Open Roster
      </span>
    </span>
  );
}
