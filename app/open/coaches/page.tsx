import KeepFresh from '@/components/KeepFresh';
import CoachesList, { coachesMetadata } from '@/components/lists/CoachesList';
import { EVERYTHING } from '@/lib/list-params';

/** /coaches for anyone, made ahead of time so it opens at once. next.config.js sends them here. */
export const revalidate = 60;
export const metadata = coachesMetadata(EVERYTHING);

export default function OpenCoaches() {
  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <CoachesList {...EVERYTHING} />
    </>
  );
}
