'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Photo from '@/components/Photo';
import { stickers, type Done, type Sticker } from '@/lib/stickers';
import { usePlay } from './PlayProvider';

const TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-[1.5deg]'];

export function useStickers(done: Done, isCoach: boolean) {
  const { career, best, longest } = usePlay();
  return useMemo(() => stickers(done, { career, best, longest }, isCoach), [done, career, best, longest, isCoach]);
}

function Picture({ sticker, number }: { sticker: Sticker; number: number }) {
  return (
    <span className="flex h-full flex-col bg-white p-1.5 text-socal-ink shadow-[0_6px_14px_-6px_rgb(11_22_54/0.55)]">
      <span className="relative block min-h-0 flex-1 overflow-hidden">
        <Photo id={sticker.photo} sizes="200px" className="absolute inset-0" />
        <span className="absolute left-0 top-0 bg-socal-night px-1.5 py-0.5 text-sm font-bold leading-tight text-white">{number}</span>
      </span>
      <span className="flex min-h-[2.75rem] items-center justify-center px-1 pt-1 text-center text-[0.9375rem] font-bold leading-[1.1]">{sticker.name}</span>
    </span>
  );
}

/** Ten places for ten stickers, like the album you had as a kid. Empty ones say how to fill them. */
export default function Album({ done, isCoach }: { done: Done; isCoach: boolean }) {
  const all = useStickers(done, isCoach);
  const got = all.filter((s) => s.got).length;
  return (
    <section id="album" className="scroll-mt-[var(--header)] bg-socal-bib">
      <div className="page py-10 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
          <h2 className="text-title">Your sticker album</h2>
          <p className="text-lg font-bold">
            {got === all.length ? 'All ten. Full album!' : `${got} of ${all.length} stuck in`}
          </p>
        </div>
        <ol className="-mx-5 mt-6 flex snap-x scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-4 pt-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-x-5 sm:gap-y-6 sm:overflow-visible sm:px-0 sm:pb-0">
          {all.map((s, i) => (
            <li key={s.id} className="aspect-[4/5] w-[9.25rem] shrink-0 snap-start sm:w-auto">
              {s.got ? (
                <div className={`h-full transition-transform duration-200 hover:rotate-0 hover:scale-[1.04] ${TILTS[i % TILTS.length]}`}>
                  <Picture sticker={s} number={i + 1} />
                </div>
              ) : (
                <Link
                  href={s.href ?? '#main'}
                  className="group flex h-full flex-col justify-between border-2 border-dashed border-socal-ink/45 p-3 transition-colors hover:border-solid hover:border-socal-ink hover:bg-white/35"
                >
                  <span className="font-display text-[2.75rem] font-extrabold leading-none tracking-[-0.05em] text-socal-ink/45 group-hover:text-socal-ink">
                    {i + 1}
                  </span>
                  <span className="leading-tight">
                    <span className="block font-bold">{s.name}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-snug">{s.how}</span>
                  </span>
                </Link>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Slides a sticker in the moment it's won in the game. */
export function NewSticker({ done, isCoach }: { done: Done; isCoach: boolean }) {
  const all = useStickers(done, isCoach);
  const had = useRef<Set<string>>(undefined);
  const [won, setWon] = useState<Sticker[]>([]);
  const shown = won[0];

  useEffect(() => {
    const got = all.filter((s) => s.got);
    const before = had.current;
    had.current = new Set(got.map((s) => s.id));
    const fresh = before ? got.filter((s) => !before.has(s.id)) : [];
    if (fresh.length) setWon((w) => [...w, ...fresh]);
  }, [all]);

  useEffect(() => {
    if (!shown) return;
    const next = setTimeout(() => setWon((w) => w.slice(1)), 4200);
    return () => clearTimeout(next);
  }, [shown]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-5">
      {shown && (
        <a key={shown.id} href="#album" className="stick pointer-events-auto flex items-center gap-4 rounded-2xl bg-socal-night py-3 pl-3 pr-6 text-white shadow-[0_14px_34px_-10px_rgb(11_22_54/0.65)]">
          <span className="block h-28 w-[5.5rem] shrink-0 -rotate-3">
            <Picture sticker={shown} number={all.findIndex((s) => s.id === shown.id) + 1} />
          </span>
          <span className="leading-tight">
            <span className="block font-semibold text-socal-bib">New sticker</span>
            <span className="block font-display text-heading font-extrabold">{shown.name}</span>
          </span>
        </a>
      )}
    </div>
  );
}
