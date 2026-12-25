'use client';

import { useState } from 'react';
import Shirt, { HOME_KIT, KEEPER_KIT } from '@/components/Shirt';
import { MAX_POSITIONS, POSITIONS, readPositions, regionByName } from '@/lib/options';

/** One spot for each position a player can choose. A single center back stands in the middle. */
const SPOTS = POSITIONS.filter((p) => p.id !== 'cb2').map((p) => (p.id === 'cb' ? { ...p, x: 50, y: 75 } : p.id === 'dm' ? { ...p, y: 57 } : p.id === 'gk' ? { ...p, y: 95.5 } : p));

/** Tap where you play. Your shirt goes on in your region's colors, and the first one is your main spot. */
export default function PositionPicker({ saved, region }: { saved: string | null; region: string }) {
  const [picked, setPicked] = useState(() => readPositions(saved));
  // Older profiles can hold words that aren't on the list. Those stay until something is picked.
  const [unknown, setUnknown] = useState(() => (saved && !readPositions(saved).length ? saved : ''));
  const kit = regionByName(region)?.kit ?? HOME_KIT;
  const full = picked.length >= MAX_POSITIONS;

  const press = (name: string) => {
    setUnknown('');
    setPicked((now) => (now.includes(name) ? now.filter((n) => n !== name) : full ? now : [...now, name]));
  };

  return (
    <fieldset className="grid items-center gap-x-10 gap-y-6 sm:grid-cols-[minmax(0,21rem)_1fr]">
      <legend className="sr-only">Positions</legend>
      <input type="hidden" name="position" value={unknown || picked.join(', ')} />
      <div className="turf on-dark relative aspect-[4/5] w-full max-w-[21rem] overflow-hidden rounded-xl">
        <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="2.5" aria-hidden="true">
          <path d="M16 16H384V484H16ZM16 250H384M112 16V84H288V16M112 484V416H288V484M158 16V42H242V16M158 484V458H242V484M168 84A44 44 0 0 0 232 84M168 416A44 44 0 0 1 232 416" />
          <circle cx="200" cy="250" r="44" />
        </svg>
        {SPOTS.map((p) => {
          const at = picked.indexOf(p.name);
          const on = at >= 0;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              aria-label={p.name}
              aria-disabled={!on && full}
              onClick={() => press(p.name)}
              className={`group absolute flex w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-lg ${!on && full ? 'cursor-default opacity-60' : ''}`}
              style={{ left: `${p.x}%`, top: `${2 + p.y * 0.93}%` }}
            >
              <Shirt
                number={p.number}
                kit={on ? (p.id === 'gk' ? KEEPER_KIT : kit) : undefined}
                className={`w-11 transition-transform duration-150 group-hover:-translate-y-0.5 ${on ? 'scale-[1.15] drop-shadow-[0_3px_3px_rgb(0_0_0/0.45)]' : ''}`}
              />
              <span className={`mt-0.5 rounded px-1.5 py-0.5 text-[0.6875rem] font-bold leading-tight ${on ? 'bg-socal-bib text-socal-ink' : 'bg-socal-night/80 text-white'}`}>
                {at === 0 ? 'Main' : p.short}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {unknown || picked.length ? (
          <>
            <p className="text-socal-slate">Main position</p>
            <p className="font-display text-heading font-extrabold">{unknown || picked[0]}</p>
            {picked.length > 1 && (
              <>
                <p className="mt-4 text-socal-slate">Also plays</p>
                <p className="text-lg font-semibold leading-snug">{picked.slice(1).join(', ')}</p>
              </>
            )}
          </>
        ) : (
          <p className="font-display text-heading font-extrabold">Tap where you play</p>
        )}
        <p className="mt-4 max-w-[32ch] leading-snug text-socal-slate">
          {full
            ? 'That’s all three. Tap a shirt again to take it off.'
            : `Pick up to ${MAX_POSITIONS === 3 ? 'three' : MAX_POSITIONS}. The first one is your main spot, and coaches can find you by any of them.`}
        </p>
      </div>
    </fieldset>
  );
}
