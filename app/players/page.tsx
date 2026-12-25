import type { Metadata } from 'next';
import PlayersList, { playersMetadata } from '@/components/lists/PlayersList';
import { readFilters, type SearchParams } from '@/lib/list-params';
import { getSession } from '@/lib/session';

type Props = { searchParams: SearchParams };
// next.config.js lists the same filters.
const read = (params: SearchParams) =>
  readFilters(params, ['search', 'position', 'ageGroup', 'level', 'region', 'sort']);

export const generateMetadata = ({ searchParams }: Props): Metadata => playersMetadata(read(searchParams));

export default async function PlayersPage({ searchParams }: Props) {
  return <PlayersList {...read(searchParams)} session={await getSession()} />;
}
