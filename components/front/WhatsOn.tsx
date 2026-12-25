'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Kind, OnItem } from '@/lib/whats-on';

type Tab = 'all' | Kind;

const TABS: { id: Tab; name: string }[] = [
  { id: 'all', name: 'All' },
  { id: 'pickup', name: 'Pickup' },
  { id: 'tryout', name: 'Tryouts' },
  { id: 'tournament', name: 'Tournaments' },
];

const MORE: Record<Kind, { href: string; label: (n: number) => string }> = {
  pickup: { href: '/pickup', label: (n) => (n ? `${n} pickup ${n === 1 ? 'game' : 'games'}` : 'Pickup games') },
  tryout: { href: '/posts', label: (n) => `${n} tryouts` },
  tournament: { href: '/tournaments', label: (n) => `${n} tournaments` },
};

/** The same three colors as the dates on the calendar. */
const DATE: Record<Kind, string> = {
  pickup: 'bg-socal-bib text-socal-ink',
  tryout: 'bg-socal-blue text-white',
  tournament: 'bg-socal-turfdeep text-white',
};

export default function WhatsOn({ items, totals }: { items: Record<Tab, OnItem[]>; totals: Record<Kind, number> }) {
  const [tab, setTab] = useState<Tab>('all');
  const shown = items[tab];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <h2 className="text-title">What’s on</h2>
        <fieldset className="-mx-1 flex min-w-0 max-w-full gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none] sm:gap-1">
          <legend className="sr-only">Show</legend>
          {TABS.map(({ id, name }) => (
            <label key={id} className="shrink-0 cursor-pointer font-semibold">
              <input type="radio" name="whats-on" value={id} checked={tab === id} onChange={() => setTab(id)} className="peer sr-only" />
              <span className="flex h-11 items-center gap-2 rounded-lg px-3 text-socal-slate transition-colors hover:bg-socal-mist hover:text-socal-ink peer-checked:bg-socal-night peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-socal-blue sm:px-4">
                {id !== 'all' && <span className={`hidden h-3 w-3 rounded-sm sm:block ${DATE[id]}`} aria-hidden="true" />}
                {name}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      {shown.length > 0 ? (
        <ul className="mt-5 grid gap-2.5 sm:mt-7 sm:gap-4 lg:grid-cols-2" aria-live="polite">
          {shown.map((item, i) => (
            <li key={item.id} className={`min-w-0 ${i > 2 ? 'hidden sm:block' : ''}`}>
              <Link
                href={item.href}
                prefetch={false}
                className="group flex h-full items-stretch overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-[0_0_0_2px_#1a56db]"
              >
                <span className={`flex w-[5.25rem] shrink-0 flex-col items-center justify-center py-4 leading-none sm:w-28 sm:py-6 ${DATE[item.kind]}`}>
                  <span className="text-sm font-semibold">{item.weekday}</span>
                  <span className="my-1 font-display text-[2.375rem] font-extrabold tracking-[-0.045em] sm:text-[3rem]">{item.day}</span>
                  <span className="text-sm font-semibold">{item.month}</span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3 leading-snug sm:px-6">
                  <span className="text-sm font-semibold text-socal-slate">{item.label}</span>
                  <h3 className="truncate text-subheading group-hover:text-socal-blue sm:text-[1.375rem]">{item.title}</h3>
                  {item.line && <span className="hidden truncate font-medium sm:block">{item.line}</span>}
                  <span className="truncate text-socal-slate">{item.where}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-2xl bg-socal-mist px-5 py-10 sm:mt-7 sm:px-10 sm:py-14">
          <p className="max-w-[24ch] text-heading font-extrabold">
            {tab === 'pickup' ? 'No pickup games up right now. Yours would be first.' : 'Nothing coming up right now.'}
          </p>
          {tab === 'pickup' && (
            <Link href="/pickup/create" prefetch={false} className="btn-primary mt-5">
              Post a pickup game
            </Link>
          )}
        </div>
      )}

      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 sm:mt-6 sm:gap-x-6">
        <span className="hidden font-semibold sm:inline">See all</span>
        {(Object.keys(MORE) as Kind[])
          .filter((kind) => tab === 'all' || tab === kind)
          .map((kind) => (
            <Link key={kind} href={MORE[kind].href} className="link">
              {MORE[kind].label(totals[kind])}
            </Link>
          ))}
      </p>
    </>
  );
}
