import Link from 'next/link';
import { PAGE_SIZE } from '@/lib/queries';

export { default as EmptyState } from './EmptyState';

export function Pagination({
  path,
  filters,
  page,
  total,
}: {
  path: string;
  filters: Record<string, unknown>;
  page: number;
  total: number;
}) {
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages < 2) return null;
  const href = (n: number) => {
    const params = new URLSearchParams(filters as Record<string, string>);
    if (n > 1) params.set('page', String(n));
    return params.size ? `${path}?${params}` : path;
  };
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4 py-8">
      {page > 1 ? <Link className="btn-outline" href={href(page - 1)}>Previous</Link> : <span />}
      <span className="text-socal-slate">
        Page {page} of {pages}
      </span>
      {page < pages ? <Link className="btn-outline" href={href(page + 1)}>Next</Link> : <span />}
    </nav>
  );
}

export function ResultCount({ total, one, many }: { total: number; one: string; many: string }) {
  return (
    <p className="pb-5 pt-8 text-lg font-semibold" aria-live="polite">
      {total} {total === 1 ? one : many}
    </p>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap gap-x-2 text-socal-slate">
        {items.map((item) => (
          <li key={item.href} className="after:ml-2 after:content-['/'] last:after:hidden">
            <Link href={item.href} className="hover:text-socal-blue hover:underline">
              {item.name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
