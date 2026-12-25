import KeepFresh from '@/components/KeepFresh';
import PickupList, { pickupMetadata } from '@/components/lists/PickupList';
import { anyGames } from '@/lib/games';
import { EVERYTHING } from '@/lib/list-params';

/** /pickup for signed-out visitors, made ahead of time so it opens at once. next.config.js sends them here. */
export const revalidate = 60;
/** Google skips it while it's empty, and finds it again by itself after the first game. */
export const generateMetadata = async () => pickupMetadata(EVERYTHING, !(await anyGames()));

export default function OpenPickup() {
  return (
    <>
      <KeepFresh madeAt={Date.now()} live />
      <PickupList {...EVERYTHING} session={null} />
    </>
  );
}
