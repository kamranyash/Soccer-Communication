import type { Metadata } from 'next';
import TournamentsList, { tournamentsMetadata } from '@/components/lists/TournamentsList';
import { readFilters, type SearchParams } from '@/lib/list-params';
import { getSession } from '@/lib/session';

type Props = { searchParams: Promise<SearchParams> };
// next.config.js lists the same filters.
const read = (params: SearchParams) => readFilters(params, ['search', 'ageGroup', 'gender', 'region']);

export const generateMetadata = async ({ searchParams }: Props): Promise<Metadata> => tournamentsMetadata(read(await searchParams));

export default async function TournamentsPage({ searchParams }: Props) {
  return <TournamentsList {...read(await searchParams)} session={await getSession()} />;
}
