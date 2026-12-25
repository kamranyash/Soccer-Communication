import type { Metadata } from 'next';
import CoachesList, { coachesMetadata } from '@/components/lists/CoachesList';
import { readFilters, type SearchParams } from '@/lib/list-params';

type Props = { searchParams: Promise<SearchParams> };
// next.config.js lists the same filters.
const read = (params: SearchParams) =>
  readFilters(params, ['search', 'level', 'region', 'sort']);

export const generateMetadata = async ({ searchParams }: Props): Promise<Metadata> => coachesMetadata(read(await searchParams));

export default async function CoachesPage({ searchParams }: Props) {
  return <CoachesList {...read(await searchParams)} />;
}
