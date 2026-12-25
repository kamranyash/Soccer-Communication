import KeepFresh from '@/components/KeepFresh';
import TournamentsList, { tournamentsMetadata } from '@/components/lists/TournamentsList';
import { EVERYTHING } from '@/lib/list-params';

/** /tournaments for signed-out visitors, made ahead of time so it opens at once. next.config.js sends them here. */
export const revalidate = 60;
export const metadata = tournamentsMetadata(EVERYTHING);

export default function OpenTournaments() {
  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <TournamentsList {...EVERYTHING} session={null} />
    </>
  );
}
