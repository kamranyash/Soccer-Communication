import KeepFresh from '@/components/KeepFresh';
import PlayersList, { playersMetadata } from '@/components/lists/PlayersList';
import { EVERYTHING } from '@/lib/list-params';
import { anyPlayers } from '@/lib/queries';

/** /players for signed-out visitors, made ahead of time so it opens at once. next.config.js sends them here. */
export const revalidate = 60;
/** Google skips it while it's empty, and finds it again by itself after the first player. */
export const generateMetadata = async () => playersMetadata(EVERYTHING, !(await anyPlayers()));

export default function OpenPlayers() {
  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <PlayersList {...EVERYTHING} session={null} />
    </>
  );
}
