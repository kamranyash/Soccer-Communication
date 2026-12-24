import type { PhotoId } from '@/lib/photos';
import Photo from './Photo';

/** A photo across the top of a detail page. Put a `-mt-24` page block after it. */
export default function Banner({ photo, children }: { photo: PhotoId; children?: React.ReactNode }) {
  return (
    <div className="relative h-44 overflow-hidden bg-socal-night sm:h-80">
      <Photo id={photo} eager />
      {children}
    </div>
  );
}
