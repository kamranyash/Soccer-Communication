import type { Metadata } from 'next';
import ScrimmagesList, { scrimmagesMetadata } from '@/components/lists/ScrimmagesList';
import { readFilters, type SearchParams } from '@/lib/list-params';
import { getSession } from '@/lib/session';

type Props = { searchParams: Promise<SearchParams> };
// next.config.js lists the same filters.
const read = (params: SearchParams) =>
  readFilters(params, ['ageGroup', 'gender', 'level', 'region', 'field']);

export const generateMetadata = async ({ searchParams }: Props): Promise<Metadata> => scrimmagesMetadata(read(await searchParams));

export default async function ScrimmagesPage({ searchParams }: Props) {
  return <ScrimmagesList {...read(await searchParams)} session={await getSession()} />;
}
