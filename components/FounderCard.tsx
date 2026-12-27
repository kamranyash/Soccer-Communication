'use client';

import { useState } from 'react';
import { FOUNDER } from '@/lib/founder';
import { LogoMark } from './Logo';

const STATS = [
  { what: 'Summers of Kamp Futbal', count: '3' },
  { what: 'Kids at camp each year', count: '25' },
  { what: 'AYSO games refereed', count: '40+' },
  { what: 'Soccer websites built', count: '1' },
  { what: 'Years of piano', count: '12' },
  { what: 'Years of viola', count: '7' },
];

const FACE =
  'absolute inset-0 flex flex-col rounded-lg bg-white p-2.5 text-socal-ink shadow-[0_18px_30px_-10px_rgb(4_12_8/0.75)] [backface-visibility:hidden]';

/** The founder as a soccer card: photo on the front, numbers on the back. */
export default function FounderCard() {
  const [turned, setTurned] = useState(false);
  const turn = () => setTurned((t) => !t);
  return (
    <div className="flex flex-col items-center">
      {/* The button below does the same for keyboards and screen readers. */}
      <div onClick={turn} className="group h-[25.5rem] w-[18rem] cursor-pointer [perspective:80rem] lg:h-[29rem] lg:w-[20.5rem]">
        <div
          className={`relative h-full w-full transition-transform duration-500 ease-out [transform-style:preserve-3d] ${
            turned ? '[transform:rotate(2deg)_rotateY(180deg)]' : '[transform:rotate(-3deg)] group-hover:[transform:rotate(-1deg)]'
          }`}
        >
          <div className={FACE} aria-hidden={turned}>
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <img src={FOUNDER.photo} alt={FOUNDER.name} width={800} height={800} className="h-full w-full object-cover" />
            </div>
            <div className="flex items-center justify-between gap-2 bg-socal-night px-3 py-2 text-white">
              <p className="font-display text-[1.25rem] font-extrabold leading-none tracking-[-0.03em] lg:text-[1.4375rem]">{FOUNDER.name}</p>
              <LogoMark className="h-9 w-auto shrink-0" />
            </div>
          </div>
          <div className={`${FACE} [transform:rotateY(180deg)]`} aria-hidden={!turned}>
            <div className="flex flex-1 flex-col bg-socal-bib px-4 pb-4 pt-3.5">
              <p className="font-display text-[1.375rem] font-extrabold leading-none tracking-[-0.03em]">{FOUNDER.name}</p>
              <dl className="mt-3 flex-1 border-t-2 border-socal-ink">
                {STATS.map(({ what, count }) => (
                  <div key={what} className="flex items-baseline justify-between gap-3 border-b border-socal-ink/25 py-[0.4rem] lg:py-[0.7rem]">
                    <dt className="text-[0.9375rem] font-medium leading-tight">{what}</dt>
                    <dd className="font-display text-xl font-extrabold leading-none tracking-[-0.03em]">{count}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[0.9375rem] leading-snug">Likes European soccer, backgammon, running and ghormeh sabzi.</p>
            </div>
          </div>
        </div>
      </div>
      <button type="button" onClick={turn} className="btn mt-6 bg-socal-night text-white hover:bg-socal-blue">
        {turned ? 'See the front' : 'Turn the card over'}
      </button>
    </div>
  );
}
