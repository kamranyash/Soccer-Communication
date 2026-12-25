import type { Metadata } from 'next';
import KeepFresh from '@/components/KeepFresh';
import PickupList, { pickupMetadata } from '@/components/lists/PickupList';
import { readFilters, type SearchParams } from '@/lib/list-params';
import { getSession } from '@/lib/session';

type Props = { searchParams: Promise<SearchParams> };
// next.config.js lists the same filters.
const read = (params: SearchParams) =>
  readFilters(params, ['search', 'ageGroup', 'level', 'region']);

export const generateMetadata = async ({ searchParams }: Props): Promise<Metadata> => pickupMetadata(read(await searchParams));

export default async function PickupPage({ searchParams }: Props) {
  return (
    <>
      <KeepFresh live />
      <PickupList {...read(await searchParams)} session={await getSession()} />
    </>
  );
}
