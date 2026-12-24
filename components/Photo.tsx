import { PHOTOS, photoSrc, type PhotoId } from '@/lib/photos';

/** A photo that fills its box. Decorative by default; pass `described` when it says something the text doesn't. */
export default function Photo({
  id,
  sizes = '100vw',
  className = '',
  eager = false,
  described = false,
}: {
  id: PhotoId;
  sizes?: string;
  className?: string;
  eager?: boolean;
  described?: boolean;
}) {
  const { alt, widths } = PHOTOS[id];
  return (
    <img
      src={photoSrc(id, widths[0])}
      srcSet={widths.map((w) => `${photoSrc(id, w)} ${w}w`).join(', ')}
      sizes={sizes}
      alt={described ? alt : ''}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
