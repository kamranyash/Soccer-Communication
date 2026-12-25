import { formatDate, formatDay, formatMonth } from '@/lib/format';
import { dayOf } from '@/lib/tournament-dates';

const shortDay = (day: string) => `${formatMonth(dayOf(day))} ${formatDate(dayOf(day))}`;
export const plural = (n: number, one: string) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`;

/** The next round number up, so the top line of the chart is easy to read. */
function roundUp(n: number) {
  if (n <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 4, 5, 6, 8, 10].map((m) => m * step).find((m) => m >= n && m % 2 === 0) ?? 10 * step;
}

/** One bar a day, oldest first. Point at a bar or tab to it for its number. */
export default function DayChart({
  days,
  unit,
  className = 'mt-5 h-60',
}: {
  days: { day: string; value: number; note?: string }[];
  unit: string;
  className?: string;
}) {
  const top = roundUp(Math.max(...days.map((d) => d.value)));
  const every = Math.ceil(days.length / 4);
  return (
    <div className={`relative pb-7 pl-9 ${className}`}>
      {[top, top / 2, 0].map((value) => (
        <div key={value} className="absolute left-0 right-0" style={{ bottom: `calc(1.75rem + (100% - 1.75rem) * ${value / top})` }}>
          <span className="absolute bottom-0 left-0 w-7 translate-y-1/2 text-right text-sm leading-none text-socal-slate">{value}</span>
          <span className={`absolute left-9 right-0 border-t ${value === 0 ? 'border-[#9AA7C0]' : 'border-socal-line'}`} />
        </div>
      ))}
      <div className="relative flex h-full items-end">
        {days.map((d, i) => (
          <div key={d.day} className="group relative flex h-full min-w-0 flex-1 items-end justify-center" tabIndex={0} aria-label={`${formatDay(dayOf(d.day))}: ${plural(d.value, unit)}`}>
            <span
              className="block w-[calc(100%-2px)] max-w-6 rounded-t bg-socal-blue group-hover:bg-socal-navy group-focus:bg-socal-navy"
              style={{ height: d.value ? `max(${(d.value / top) * 100}%, 3px)` : 0 }}
            />
            {(days.length - 1 - i) % every === 0 && (
              <span className={`absolute top-full mt-2 whitespace-nowrap text-sm leading-none text-socal-slate ${
                  i === days.length - 1 ? 'right-0' : i === days.length - 1 - every ? 'max-sm:hidden' : ''
                }`}>
                {shortDay(d.day)}
              </span>
            )}
            <span
              className={`pointer-events-none absolute bottom-1/2 z-10 hidden whitespace-nowrap rounded-lg bg-socal-night px-3 py-2 text-sm leading-snug text-white group-hover:block group-focus:block ${
                i < days.length / 3 ? 'left-0' : i > (days.length * 2) / 3 ? 'right-0' : ''
              }`}
            >
              <span className="block font-bold">{plural(d.value, unit)}</span>
              {d.note}
              <span className="block text-white/75">{formatDay(dayOf(d.day))}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
