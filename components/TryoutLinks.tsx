import Link from 'next/link';
import { REGIONS } from '@/lib/options';
import { TOPICS } from '@/lib/topics';

const pick = (...groups: string[]) =>
  TOPICS.filter((t) => groups.includes(t.group)).map((t) => ({ href: `/tryouts/${t.slug}`, label: t.label }));

const ROWS = [
  { name: 'Age', links: pick('age') },
  { name: 'Team', links: pick('side') },
  { name: 'League', links: pick('league') },
  { name: 'Region', links: REGIONS.map((r) => ({ href: `/tryouts/${r.slug}`, label: r.name })) },
];

/** Every way to narrow down tryouts, as plain links. */
export default function TryoutLinks({ current }: { current?: string }) {
  return (
    <nav aria-labelledby="narrow" className="border-t border-socal-line pt-8">
      <h2 id="narrow" className="text-heading">Tryouts by age, team and league</h2>
      <dl className="mt-4 space-y-3">
        {ROWS.map((row) => (
          <div key={row.name} className="sm:grid sm:grid-cols-[6rem_1fr]">
            <dt className="font-semibold">{row.name}</dt>
            <dd className="flex flex-wrap gap-x-4">
              {row.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={link.href === `/tryouts/${current}` ? 'page' : undefined}
                  className="link inline-block py-1 aria-[current=page]:font-bold aria-[current=page]:text-socal-ink aria-[current=page]:no-underline sm:py-0"
                >
                  {link.label}
                </Link>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </nav>
  );
}
