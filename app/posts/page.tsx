import type { Metadata } from 'next';
import PostsList, { postsMetadata } from '@/components/lists/PostsList';
import { readFilters, type SearchParams } from '@/lib/list-params';
import { getSession } from '@/lib/session';

type Props = { searchParams: SearchParams };
// next.config.js lists the same filters.
const read = (params: SearchParams) =>
  readFilters(params, ['search', 'type', 'ageGroup', 'level', 'region']);

export const generateMetadata = ({ searchParams }: Props): Metadata => postsMetadata(read(searchParams));

export default async function PostsPage({ searchParams }: Props) {
  return <PostsList {...read(searchParams)} session={await getSession()} />;
}
