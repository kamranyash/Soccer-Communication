import KeepFresh from '@/components/KeepFresh';
import CoachesList, { coachesMetadata } from '@/components/lists/CoachesList';
import { EVERYTHING } from '@/lib/list-params';
import { anyCoaches } from '@/lib/queries';

/** /coaches for anyone, made ahead of time so it opens at once. next.config.js sends them here. */
export const revalidate = 60;
/** Google skips it while it's empty, and finds it again by itself after the first coach. */
export const generateMetadata = async () => coachesMetadata(EVERYTHING, !(await anyCoaches()));

export default function OpenCoaches() {
  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <CoachesList {...EVERYTHING} />
    </>
  );
}
