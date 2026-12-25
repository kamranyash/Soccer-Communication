import type { Metadata } from 'next';
import Link from 'next/link';
import AdminHeader from '@/components/admin/AdminHeader';
import DayChart from '@/components/admin/DayChart';
import SignupRow from '@/components/admin/SignupRow';
import { countSignups, GROUPS, type Group, listSignups, readGroup, requireAdmin, SIGNUPS_PER_PAGE } from '@/lib/admin';

export const dynamic = 'force-dynamic';

// Searches can hold someone's address, so the page's own address stays here.
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false }, referrer: 'no-referrer' };

type Props = { searchParams: Record<string, string | string[] | undefined> };

function address({ group, search, page = 1 }: { group: Group; search: string; page?: number }) {
  const params = new URLSearchParams();
  if (group !== 'all') params.set('show', group);
  if (search) params.set('search', search);
  if (page > 1) params.set('page', String(page));
  return params.size ? `/admin?${params}#people` : '/admin#people';
}

/** Everyone with an account. Only the owner can open it. */
export default async function AdminPage({ searchParams }: Props) {
  await requireAdmin('/admin');

  const group = readGroup(searchParams.show);
  const search = typeof searchParams.search === 'string' ? searchParams.search.replace(/\0/g, '').trim().slice(0, 80) : '';
  const page = Math.min(Math.max(parseInt(String(searchParams.page), 10) || 1, 1), 10000);
  const [counts, { items, total }] = await Promise.all([countSignups(30), listSignups({ group, search, page })]);
  const pages = Math.ceil(total / SIGNUPS_PER_PAGE);

  const tiles = [
    { label: 'Users', value: counts.groups.all },
    { label: 'Players', value: counts.groups.players },
    { label: 'Coaches', value: counts.groups.coaches },
    { label: 'New in the last 7 days', value: counts.week },
  ];

  return (
    <div className="page pb-16 pt-9 sm:pt-14">
      <AdminHeader current="/admin" />

      <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label}>
            <dt className="leading-snug text-socal-slate">{tile.label}</dt>
            <dd className="mt-1 text-title font-extrabold">{tile.value.toLocaleString('en-US')}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-12">
        <h2 className="text-heading">Sign-ups each day</h2>
        <DayChart unit="sign-up" days={counts.byDay} />
      </section>

      <section id="people" className="mt-12 scroll-mt-24">
        <h2 className="text-heading">Everyone who signed up</h2>
        <form action="/admin#people" role="search" className="mt-5 flex max-w-xl gap-2">
          {group !== 'all' && <input type="hidden" name="show" value={group} />}
          <label htmlFor="search" className="sr-only">
            Search by name, email, club or team
          </label>
          <input id="search" name="search" type="search" defaultValue={search} key={search} placeholder="Name, email, club or team" autoComplete="off" className="field" />
          <button className="btn-primary">Search</button>
        </form>
        <nav aria-label="Show" className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(GROUPS) as Group[]).map((g) => (
            <Link
              key={g}
              href={address({ group: g, search })}
              prefetch={false}
              aria-current={g === group ? 'true' : undefined}
              className="rounded-lg bg-socal-mist px-3 py-1.5 font-semibold text-socal-slate hover:text-socal-ink aria-[current=true]:bg-socal-night aria-[current=true]:text-white"
            >
              {GROUPS[g].label} <span className="font-normal">{counts.groups[g].toLocaleString('en-US')}</span>
            </Link>
          ))}
        </nav>

        {search && (
          <p className="mt-6" aria-live="polite">
            {total} found for “{search}”.{' '}
            <Link href={address({ group, search: '' })} prefetch={false} className="link">
              Clear search
            </Link>
          </p>
        )}
        {items.length > 0 ? (
          <ul className="mt-6 divide-y divide-socal-line border-y border-socal-line">
            {items.map((user) => (
              <SignupRow key={user.id} user={user} />
            ))}
          </ul>
        ) : (
          !search && <p className="mt-6 text-socal-slate">Nobody here{page > 1 ? ' on this page' : ' yet'}.</p>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="flex items-center justify-between gap-4 pt-8">
            {page > 1 ? <Link className="btn-outline" prefetch={false} href={address({ group, search, page: page - 1 })}>Newer</Link> : <span />}
            <span className="text-socal-slate">
              Page {page} of {pages}
            </span>
            {page < pages ? <Link className="btn-outline" prefetch={false} href={address({ group, search, page: page + 1 })}>Older</Link> : <span />}
          </nav>
        )}
      </section>
    </div>
  );
}
