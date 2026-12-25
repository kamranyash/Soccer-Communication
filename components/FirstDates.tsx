import Link from 'next/link';
import { formatDate, formatMonth } from '@/lib/format';
import type { FirstDate } from '@/lib/listings';

/** The first day to go for each age or region, so nobody has to read a whole list to find theirs. */
export default function FirstDates({
  title,
  items,
  wide = false,
}: {
  title: string;
  items: (FirstDate & { label: string; href: string })[];
  /** For labels longer than an age group. */
  wide?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="text-heading">{title}</h2>
      <ul className={`mt-4 grid gap-2 ${wide ? 'grid-cols-2 lg:grid-cols-5' : 'grid-cols-4 sm:grid-cols-5 lg:grid-cols-7'}`}>
        {items.map(({ label, href, date, clubs }) => (
          <li key={label}>
            <Link href={href} className="group block h-full rounded-lg bg-socal-mist px-3 py-2.5 leading-tight">
              <span className="block font-bold group-hover:text-socal-blue group-hover:underline group-hover:underline-offset-4">{label}</span>
              <span className="mt-1 block whitespace-nowrap">
                {formatMonth(date)} {formatDate(date)}
              </span>
              <span className="block text-sm text-socal-slate">
                {clubs} {clubs === 1 ? 'club' : 'clubs'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
