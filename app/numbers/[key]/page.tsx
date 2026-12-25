import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SkipThisDevice } from '@/components/Counter';
import { formatDate, formatDay, formatFullDay, formatMonth } from '@/lib/format';
import { isKey, readNumbers } from '@/lib/tally';
import { dayOf } from '@/lib/tournament-dates';

export const dynamic = 'force-dynamic';

// The key is in the address, so it must not leave with a click to another site.
export const metadata: Metadata = {
  title: 'Visitors',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

type Props = { params: { key: string }; searchParams: { days?: string } };

const RANGES = [7, 30, 90];

const shortDay = (day: string) => `${formatMonth(dayOf(day))} ${formatDate(dayOf(day))}`;
const plural = (n: number, one: string) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`;

/** The next round number up, so the top line of the chart is easy to read. */
function roundUp(n: number) {
  if (n <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 4, 5, 6, 8, 10].map((m) => m * step).find((m) => m >= n && m % 2 === 0) ?? 10 * step;
}

function VisitsChart({ days }: { days: { day: string; visits: number; views: number }[] }) {
  const top = roundUp(Math.max(...days.map((d) => d.visits)));
  const every = Math.ceil(days.length / 4);
  return (
    <div className="relative mt-5 h-60 pb-7 pl-9">
      {[top, top / 2, 0].map((value) => (
        <div key={value} className="absolute left-0 right-0" style={{ bottom: `calc(1.75rem + (100% - 1.75rem) * ${value / top})` }}>
          <span className="absolute bottom-0 left-0 w-7 translate-y-1/2 text-right text-sm leading-none text-socal-slate">{value}</span>
          <span className={`absolute left-9 right-0 border-t ${value === 0 ? 'border-[#9AA7C0]' : 'border-socal-line'}`} />
        </div>
      ))}
      <div className="relative flex h-full items-end">
        {days.map((d, i) => (
          <div key={d.day} className="group relative flex h-full min-w-0 flex-1 items-end justify-center" tabIndex={0} aria-label={`${formatDay(dayOf(d.day))}: ${plural(d.visits, 'visit')}`}>
            <span
              className="block w-[calc(100%-2px)] max-w-6 rounded-t bg-socal-blue group-hover:bg-socal-navy group-focus:bg-socal-navy"
              style={{ height: d.visits ? `max(${(d.visits / top) * 100}%, 3px)` : 0 }}
            />
            {(days.length - 1 - i) % every === 0 && (
              <span className={`absolute top-full mt-2 whitespace-nowrap text-sm leading-none text-socal-slate ${i === days.length - 1 ? 'right-0' : ''}`}>
                {shortDay(d.day)}
              </span>
            )}
            <span
              className={`pointer-events-none absolute bottom-1/2 z-10 hidden whitespace-nowrap rounded-lg bg-socal-night px-3 py-2 text-sm leading-snug text-white group-hover:block group-focus:block ${
                i < days.length / 3 ? 'left-0' : i > (days.length * 2) / 3 ? 'right-0' : ''
              }`}
            >
              <span className="block font-bold">{plural(d.visits, 'visit')}</span>
              {plural(d.views, 'page')} opened
              <span className="block text-white/75">{formatDay(dayOf(d.day))}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Ranking({ title, rows, note }: { title: string; rows: { name: string; total: number; url?: string | null }[]; note?: string }) {
  const most = rows[0]?.total ?? 1;
  return (
    <section>
      <h2 className="text-heading">{title}</h2>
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

/** How many people come to the site, for the people who run it. */
export default async function NumbersPage({ params, searchParams }: Props) {
  if (!isKey(params.key)) notFound();
  const length = RANGES.find((r) => String(r) === searchParams.days) ?? 30;
  const n = await readNumbers(length);
  const tiles = [
    { label: 'Visits', value: n.visits },
    { label: 'Pages opened', value: n.views },
    { label: 'New accounts', value: n.joined },
    { label: 'Players and coaches in all', value: `${n.players} and ${n.coaches}` },
  ];

  return (
    <div className="page pb-16 pt-9 sm:pt-14">
      <SkipThisDevice />
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h1 className="text-title">Visitors</h1>
        <nav aria-label="Days shown" className="flex gap-1 rounded-lg bg-socal-mist p-1">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/numbers/${params.key}?days=${r}`}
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
        aren’t counted. Keep the link to this page to yourself.
      </p>

      <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label}>
            <dt className="leading-snug text-socal-slate">{tile.label}</dt>
            <dd className="mt-1 text-title font-extrabold">{tile.value.toLocaleString('en-US')}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-12">
        <h2 className="text-heading">Visits each day</h2>
        <VisitsChart days={n.byDay} />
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

      <div className="mt-12 grid gap-x-14 gap-y-12 lg:grid-cols-2">
        <Ranking title="Pages people open" rows={n.pages} note="A * stands for any one post, game or profile. Those are counted together." />
        <div className="space-y-12">
          <Ranking
            title="Where they came from"
            rows={n.sources}
            note="Direct means they typed the address, or came from an app or message that doesn’t say."
          />
          <Ranking title="Phone or computer" rows={n.devices} />
        </div>
      </div>
    </div>
  );
}
