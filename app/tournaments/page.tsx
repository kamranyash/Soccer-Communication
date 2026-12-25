import type { Metadata } from 'next';
import TournamentsList, { tournamentsMetadata } from '@/components/lists/TournamentsList';
import { readFilters, type SearchParams } from '@/lib/list-params';
import { getSession } from '@/lib/session';

type Props = { searchParams: SearchParams };
// next.config.js lists the same filters.
const read = (params: SearchParams) => readFilters(params, ['search', 'ageGroup', 'gender', 'region']);

export const generateMetadata = ({ searchParams }: Props): Metadata => tournamentsMetadata(read(searchParams));

export default async function TournamentsPage({ searchParams }: Props) {
  return <TournamentsList {...read(searchParams)} session={await getSession()} />;
}
