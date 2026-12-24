import { thumb } from '@/lib/format';

const SIZES = {
  sm: { box: 'h-12 w-12 text-xl', px: 48 },
  lg: { box: 'h-28 w-28 border-4 border-white text-5xl shadow-card sm:h-32 sm:w-32', px: 128 },
};

/** A person: their photo, or their initials. */
export default function Disc({
  photoUrl,
  initials,
  size = 'sm',
}: {
  photoUrl?: string | null;
  initials?: string;
  size?: keyof typeof SIZES;
}) {
  const { box, px } = SIZES[size];
  if (photoUrl) {
    return (
      <img
        src={thumb(photoUrl, px)}
        alt=""
        width={px}
        height={px}
        loading="lazy"
        className={`${box} shrink-0 rounded-full bg-socal-mist object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${box} inline-flex shrink-0 items-center justify-center rounded-full bg-socal-blue font-display font-extrabold leading-none text-white`}
    >
      {initials || '?'}
    </span>
  );
}
