'use client';

import { useState } from 'react';
import Link from 'next/link';
import Photo from '@/components/Photo';
import type { Poster, PosterTab, Wall } from '@/lib/home-posters';
import type { Kind } from '@/lib/whats-on';

const TABS: { id: PosterTab; name: string }[] = [
  { id: 'all', name: 'All' },
  { id: 'tryout', name: 'Tryouts' },
  { id: 'pickup', name: 'Pickup' },
  { id: 'tournament', name: 'Tournaments' },
];

const MORE: Record<Kind, { href: string; label: (n: number) => string }> = {
  tryout: { href: '/posts', label: (n) => `All ${n} tryouts` },
  pickup: { href: '/pickup', label: (n) => (n ? `All ${n} pickup ${n === 1 ? 'game' : 'games'}` : 'Pickup games') },
  tournament: { href: '/tournaments', label: (n) => `All ${n} tournaments` },
};

/** The same three colors as on the front page's calendar. */
const DATE: Record<Kind, string> = {
  pickup: 'bg-socal-bib text-socal-ink',
  tryout: 'bg-socal-blue text-white',
  tournament: 'bg-socal-turfdeep text-white',
};

function PosterCard({ poster: p }: { poster: Poster }) {
  return (
    <Link
      href={p.href}
      className="group relative flex h-full min-h-[15.5rem] flex-col justify-between overflow-hidden rounded-2xl bg-socal-night text-white outline-offset-2 transition duration-200 hover:-translate-y-1.5 hover:shadow-[0_18px_30px_-14px_rgb(11_22_54/0.6)] sm:min-h-[22rem]"
    >
      <span className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.07]">
        <Photo id={p.photo} sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 300px" />
      </span>
      <span className="absolute inset-0 bg-gradient-to-t from-[#070e24] from-15% via-[#070e24]/75 via-45% to-transparent to-80%" />
      <span className="relative flex items-start justify-between">
        <span className={`flex w-[4.25rem] flex-col items-center rounded-br-2xl py-2.5 leading-none sm:w-[5.5rem] sm:py-3.5 ${DATE[p.kind]}`}>
          <span className="text-sm font-semibold">{p.weekday}</span>
          <span className="my-0.5 font-display text-[2rem] font-extrabold tracking-[-0.045em] sm:text-[2.75rem]">{p.day}</span>
          <span className="text-sm font-semibold">{p.month}</span>
        </span>
        {p.fits && <span className="m-2 rounded bg-white px-2 py-1 text-sm font-bold leading-tight text-socal-ink sm:m-3">For you</span>}
      </span>
      <span className="relative block p-3 leading-snug sm:p-4">
        <span className="block text-sm font-semibold text-socal-bib">{p.label}</span>
        <h3 className="mt-1 text-[1.125rem] leading-[1.08] tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-[1.5rem]">{p.title}</h3>
        {p.line && <span className="mt-1.5 hidden font-medium sm:block">{p.line}</span>}
        <span className="mt-1 block text-[0.9375rem] leading-tight text-white/85">{p.where}</span>
      </span>
    </Link>
  );
}

export type Own = { href: string; title: string; line: string };

/** The one that isn't up yet. */
function OwnPoster({ own }: { own: Own }) {
  return (
    <Link
      href={own.href}
      className="group flex h-full min-h-[15.5rem] flex-col justify-between rounded-2xl bg-socal-bib p-3.5 text-socal-ink transition duration-200 hover:-translate-y-1.5 hover:shadow-[0_18px_30px_-14px_rgb(11_22_54/0.6)] sm:min-h-[22rem] sm:p-5"
    >
      <svg viewBox="0 0 48 48" className="h-14 w-14 transition-transform duration-300 ease-out group-hover:rotate-90 sm:h-20 sm:w-20" fill="none" stroke="currentColor" strokeWidth="7" aria-hidden="true">
        <path d="M24 4v40M4 24h40" />
      </svg>
      <span>
        <h3 className="text-[1.375rem] leading-[1.02] tracking-[-0.03em] sm:text-[2rem]">{own.title}</h3>
        <span className="mt-2 block font-medium leading-snug">{own.line}</span>
      </span>
    </Link>
  );
}

/** Everything coming up as posters to pick from. */
export default function Posters({ wall, own }: { wall: Wall; own: Own }) {
  const [tab, setTab] = useState<PosterTab>('all');
  const posters = wall.posters[tab];
  // Fourth, so it's the last of the four that phones show.
  const at = tab === 'all' ? Math.min(3, posters.length) : tab === 'pickup' ? posters.length : -1;
  const cards = posters.map((p) => <PosterCard key={p.id} poster={p} />);
  if (at >= 0) cards.splice(at, 0, <OwnPoster key="own" own={own} />);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h2 className="text-title">Pick your next game</h2>
        <fieldset className="-mx-1 flex min-w-0 max-w-full gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none] sm:gap-1">
          <legend className="sr-only">Show</legend>
          {TABS.map(({ id, name }) => (
            <label key={id} className="shrink-0 cursor-pointer font-semibold">
              <input type="radio" name="wall" value={id} checked={tab === id} onChange={() => setTab(id)} className="peer sr-only" />
              <span className="flex h-11 items-center rounded-lg px-3 text-socal-slate transition-colors hover:bg-socal-mist hover:text-socal-ink peer-checked:bg-socal-night peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-socal-blue sm:px-4">
                {name}
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      {tab === 'tryout' && wall.note && <p className="mt-2 text-socal-slate">{wall.note}</p>}

      <ul key={tab} className="wall mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 max-sm:[&>li:nth-child(n+5)]:hidden sm:max-lg:[&>li:nth-child(n+7)]:hidden">
        {cards.map((card, i) => (
          <li key={card.key} style={{ animationDelay: `${i * 45}ms` }}>
            {card}
          </li>
        ))}
      </ul>

      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        {(Object.keys(MORE) as Kind[])
          .filter((kind) => tab === 'all' || tab === kind)
          .map((kind) => (
            <Link key={kind} href={MORE[kind].href} className="link">
              {MORE[kind].label(wall.totals[kind])}
            </Link>
          ))}
      </p>
    </>
  );
}
