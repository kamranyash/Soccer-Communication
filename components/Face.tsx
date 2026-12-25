import Crest from './Crest';
import { PlayerShirt } from './cards';
import { thumb } from '@/lib/format';

/** Someone's circle: their photo, or until they add one a player's shirt on grass or a coach's badge. */
export default function Face({
  photoUrl,
  isCoach,
  name,
  region,
  position,
  className = '',
}: {
  photoUrl?: string | null;
  isCoach: boolean;
  /** The club, for a coach. */
  name?: string | null;
  region?: string | null;
  position?: string | null;
  className?: string;
}) {
  const round = `block shrink-0 overflow-hidden rounded-full ${className}`;
  // Low, or browsers fetch the faces on every page that a link here points to. See Photo.
  if (photoUrl)
    return <img src={thumb(photoUrl, 176)} alt="" width={176} height={176} fetchPriority="low" className={`${round} bg-socal-mist object-cover`} />;
  return isCoach ? (
    <span className={`${round} bg-socal-night`}>
      <Crest name={name || ''} region={region} className="mx-auto mt-[17%] w-[68%]" />
    </span>
  ) : (
    <span className={`${round} turf`}>
      <PlayerShirt player={{ position: position ?? null, region: region ?? null }} className="mx-auto mt-[15%] w-[72%]" />
    </span>
  );
}
