import type { Metadata } from 'next';
import AdminPage from '@/components/admin/AdminPage';
import { Choices, Pages, PostedRows, readList } from '@/components/admin/parts';
import { requireAdmin } from '@/lib/admin';
import { KIND_NAMES, KINDS, listPosted, pick } from '@/lib/admin-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Posts', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const PER_PAGE = 25;

/** Everything members posted. Tryouts and tournaments we found ourselves aren't here. */
export default async function PostsPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  await requireAdmin('/admin/posts');
  const kind = pick(KIND_NAMES, searchParams.show);
  const { page } = readList(searchParams);
  const all = await listPosted();
  const ofKind = (k: typeof kind) => (k === 'all' ? all : all.filter((p) => p.kind === k));
  const items = ofKind(kind);
  const shown = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const address = (k: typeof kind, p = 1) => {
    const params = new URLSearchParams({ ...(k !== 'all' && { show: k }), ...(p > 1 && { page: String(p) }) });
    return params.size ? `/admin/posts?${params}` : '/admin/posts';
  };

  return (
    <AdminPage tab="/admin/posts">
      <Choices
        label="Show"
        items={KIND_NAMES.map((k) => ({ name: KINDS[k].label, href: address(k), count: ofKind(k).length, current: k === kind }))}
      />
      <div className="card mt-5">
        {shown.length > 0 ? (
          <PostedRows items={shown} kinds={KINDS} />
        ) : (
          <p className="p-5 text-socal-slate">{page > 1 ? 'Nothing on this page.' : 'No member has posted one yet.'}</p>
        )}
      </div>
      <Pages page={page} pages={Math.ceil(items.length / PER_PAGE)} href={(p) => address(kind, p)} />
    </AdminPage>
  );
}
