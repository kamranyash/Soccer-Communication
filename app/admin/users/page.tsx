import Link from 'next/link';
import AdminPage from '@/components/admin/AdminPage';
import Notice from '@/components/Notice';
import { Choices, Pages, readList, UserRows } from '@/components/admin/parts';
import SortSelect from '@/components/admin/SortSelect';
import { adminMetadata, requireAdmin } from '@/lib/admin';
import { countGroups, GROUP_NAMES, GROUPS, listUsers, pick, SORT_NAMES, SORTS, USERS_PER_PAGE } from '@/lib/admin-data';

export const dynamic = 'force-dynamic';

// Searches can hold someone's address, so the page's own address stays here.
export const generateMetadata = adminMetadata('Users');

/** Everyone with an account. */
export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const asked = await searchParams;
  await requireAdmin();
  const { search, page } = readList(asked);
  const now = { show: pick(GROUP_NAMES, asked.show), sort: pick(SORT_NAMES, asked.sort), search, page };
  const [counts, { items, total }] = await Promise.all([
    countGroups(),
    listUsers({ group: now.show, sort: now.sort, search, page }),
  ]);

  const address = (change: Partial<typeof now>) => {
    const to = { ...now, page: 1, ...change };
    const params = new URLSearchParams();
    if (to.show !== 'all') params.set('show', to.show);
    if (to.search) params.set('search', to.search);
    if (to.sort !== 'newest') params.set('sort', to.sort);
    if (to.page > 1) params.set('page', String(to.page));
    return params.size ? `/admin/users?${params}` : '/admin/users';
  };

  return (
    <AdminPage tab="/admin/users">
      {asked.deleted === '1' && (
        <div className="mb-4">
          <Notice tone="success">Account deleted.</Notice>
        </div>
      )}
      <form action="/admin/users" role="search" className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_auto_12rem]">
        {now.show !== 'all' && <input type="hidden" name="show" value={now.show} />}
        <label htmlFor="search" className="sr-only">
          Search by name, email, club, team or region
        </label>
        <input id="search" name="search" type="search" defaultValue={search} key={search} placeholder="Name, email, club or region" autoComplete="off" className="field" />
        <button className="btn-primary">Search</button>
        <label htmlFor="sort" className="sr-only">
          Order
        </label>
        <div className="col-span-2 sm:col-span-1">
          <SortSelect value={now.sort} options={SORT_NAMES.map((s) => ({ value: s, label: SORTS[s].label }))} />
        </div>
      </form>
      <Choices
        label="Show"
        items={GROUP_NAMES.map((g) => ({ name: GROUPS[g].label, href: address({ show: g }), count: counts[g], current: g === now.show }))}
      />
      {search && (
        <p className="mt-5" aria-live="polite">
          {total} found for “{search}”.{' '}
          <Link href={address({ search: '' })} prefetch={false} className="link">
            Clear search
          </Link>
        </p>
      )}
      {items.length > 0 ? (
        <div className="card mt-5">
          <UserRows users={items} />
        </div>
      ) : (
        !search && <p className="card mt-5 p-5 text-socal-slate">Nobody here{page > 1 ? ' on this page' : ' yet'}.</p>
      )}
      <Pages page={page} pages={Math.ceil(total / USERS_PER_PAGE)} href={(p) => address({ page: p })} />
    </AdminPage>
  );
}
