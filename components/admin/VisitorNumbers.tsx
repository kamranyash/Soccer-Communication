import Link from 'next/link';
import { formatDay, formatFullDay } from '@/lib/format';
import { readNumbers } from '@/lib/tally';
import { dayOf } from '@/lib/tournament-dates';
import DayChart, { plural } from './DayChart';

const RANGES = [7, 30, 90];

function Ranking({ title, rows, note }: { title: string; rows: { name: string; total: number; url?: string | null }[]; note?: string }) {
  const most = rows[0]?.total ?? 1;
  return (
    <section className="card p-5">
      <h2 className="text-subheading">{title}</h2>
      {rows.length === 0 && <p className="mt-3 text-socal-slate">Nothing yet.</p>}
      <ul className="mt-3 space-y-2.5">
        {rows.map((row) => (
          <li key={row.name}>
            <span className="flex items-baseline justify-between gap-4 leading-snug">
              {row.url ? (
                <a href={row.url} className="min-w-0 truncate hover:text-socal-blue hover:underline">{row.name}</a>
              ) : (
                <span className="min-w-0 truncate">{row.name}</span>
              )}
              <span className="font-semibold">{row.total.toLocaleString('en-US')}</span>
            </span>
            <span className="mt-1 block h-1.5 rounded-r bg-socal-blue" style={{ width: `max(${(row.total / most) * 100}%, 3px)` }} />
          </li>
        ))}
      </ul>
      {note && <p className="mt-3 text-sm text-socal-slate">{note}</p>}
    </section>
  );
}

/** How many people come to the site. */
export default async function VisitorNumbers({ path, days, title }: { path: string; days?: string; title: React.ReactNode }) {
  const length = RANGES.find((r) => String(r) === days) ?? 30;
  const n = await readNumbers(length);
  const tiles = [
    { label: 'Visits', value: n.visits, hint: 'Times someone came to the site' },
    { label: 'Pages opened', value: n.views, hint: n.visits ? `${(n.views / n.visits).toFixed(1)} a visit` : 'None yet' },
    { label: 'New accounts', value: n.joined, hint: `In the last ${length} days` },
    {
      label: 'Sign-ups per 100 visits',
      value: n.joinedPer100 === null ? 'None yet' : n.joinedPer100.toFixed(n.joinedPer100 < 10 ? 1 : 0),
      hint: 'How many visitors make an account',
    },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        {title}
        <nav aria-label="Days shown" className="flex gap-1 rounded-lg bg-socal-mist p-1">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`${path}?days=${r}`}
              prefetch={false}
              aria-current={r === length ? 'true' : undefined}
              className="rounded px-3 py-1.5 font-semibold text-socal-slate hover:text-socal-ink aria-[current=true]:bg-socal-night aria-[current=true]:text-white"
            >
              {r} days
            </Link>
          ))}
        </nav>
      </div>
      <p className="mt-3 max-w-[60ch] text-socal-slate">
        {n.since ? `Counting since ${formatFullDay(dayOf(n.since))}.` : 'No visits counted yet.'} Search engines and this device
        aren’t counted.
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="card p-4 sm:p-5">
            <dt className="text-[0.9375rem] font-semibold leading-snug text-socal-slate">{tile.label}</dt>
            <dd className="mt-1.5 text-[2rem] font-extrabold leading-none tracking-tight">{tile.value.toLocaleString('en-US')}</dd>
            <dd className="mt-1.5 text-sm leading-snug text-socal-slate">{tile.hint}</dd>
          </div>
        ))}
      </dl>

      <section className="card mt-4 !overflow-visible p-5 sm:mt-5">
        <h2 className="text-subheading">Visits each day</h2>
        <DayChart unit="visit" days={n.byDay.map((d) => ({ day: d.day, value: d.visits, note: `${plural(d.views, 'page')} opened` }))} />
        <details className="mt-4">
          <summary className="cursor-pointer font-medium text-socal-blue">Show as a table</summary>
          <table className="mt-3 w-full max-w-md text-left">
            <thead className="text-sm text-socal-slate">
              <tr>
                <th className="py-1.5">Day</th>
                <th>Visits</th>
                <th>Pages opened</th>
              </tr>
            </thead>
            <tbody>
              {[...n.byDay].reverse().map((d) => (
                <tr key={d.day} className="border-t border-socal-line">
                  <th scope="row" className="py-1.5 font-normal">{formatDay(dayOf(d.day))}</th>
                  <td>{d.visits}</td>
                  <td>{d.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      <div className="mt-4 grid items-start gap-4 sm:mt-5 sm:gap-5 lg:grid-cols-2">
        <Ranking title="Pages people open" rows={n.pages} note="A * stands for any one post, game or profile. Those are counted together." />
        <div className="space-y-4 sm:space-y-5">
          <Ranking
            title="Where they came from"
            rows={n.sources}
            note="Direct means they typed the address, or came from an app or message that doesn’t say."
          />
          <Ranking title="Phone or computer" rows={n.devices} />
        </div>
      </div>
    </>
  );
}
