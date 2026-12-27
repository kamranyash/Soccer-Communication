import Link from 'next/link';
import { daysAway, formatDate, formatMonth, formatWeekday } from '@/lib/format';
import type { Fixture } from '@/lib/fixtures';

/** The next thing on the calendar, as the ticket for it. */
export function Ticket({ fixture: f, at }: { fixture: Fixture; at: Date }) {
  return (
    <Link href={f.href} className="ticket group flex h-full min-h-[11.5rem] bg-socal-bib text-socal-ink transition-transform duration-200 hover:-translate-y-1">
      <time dateTime={at.toISOString()} className="flex w-[7.25rem] shrink-0 flex-col items-center justify-center border-r-[3px] border-dashed border-socal-ink/35 leading-none sm:w-[8.5rem]">
        <span className="font-bold">{formatWeekday(at)}</span>
        <span className="my-1 font-display text-[4rem] font-extrabold leading-[0.9] tracking-[-0.06em] sm:text-[4.75rem]">{formatDate(at)}</span>
        <span className="font-bold">{formatMonth(at)}</span>
      </time>
      <span className="flex min-w-0 flex-1 flex-col justify-center px-5 py-4 leading-snug">
        <span className="w-fit rounded bg-socal-night px-2 py-1 text-sm font-bold leading-tight text-white">{f.onNow ? 'On now' : daysAway(at)}</span>
        <span className="mt-2 block font-display text-heading font-extrabold [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-4">{f.title}</span>
        <span className="mt-1.5 block font-medium">{[f.time, f.place].filter(Boolean).join(', ')}</span>
        {f.state && <span className="block font-bold">{f.state}</span>}
      </span>
    </Link>
  );
}

export function BlankTicket({ line, action }: { line: string; action?: { href: string; label: string } }) {
  return (
    <div className="flex h-full min-h-[11.5rem] flex-col justify-between gap-4 rounded-2xl bg-socal-bib p-5 text-socal-ink">
      <span>
        <span className="block font-display text-heading font-extrabold">No game on your calendar</span>
        <span className="mt-1.5 block max-w-[34ch] font-medium leading-snug">{line}</span>
      </span>
      {action && (
        <Link href={action.href} className="btn w-fit bg-socal-night text-white hover:bg-socal-blue">
          {action.label}
        </Link>
      )}
    </div>
  );
}
