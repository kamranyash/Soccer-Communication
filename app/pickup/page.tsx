import type { Metadata } from 'next';
import KeepFresh from '@/components/KeepFresh';
import PickupList, { pickupMetadata } from '@/components/lists/PickupList';
import { readFilters, type SearchParams } from '@/lib/list-params';
import { getSession } from '@/lib/session';

type Props = { searchParams: SearchParams };
// next.config.js lists the same filters.
const read = (params: SearchParams) =>
  readFilters(params, ['search', 'ageGroup', 'level', 'region']);

export const generateMetadata = ({ searchParams }: Props): Metadata => pickupMetadata(read(searchParams));

export default async function PickupPage({ searchParams }: Props) {
  return (
    <>
      <KeepFresh live />
      <PickupList {...read(searchParams)} session={await getSession()} />
    </>
  );
}
