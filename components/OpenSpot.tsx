'use client';

import { useState } from 'react';
import Link from 'next/link';
import { POSITIONS, aOrAn } from '@/lib/options';
import { project } from '@/lib/pitch';
import PitchFloor from './PitchFloor';
import Shirt, { HOME_KIT, KEEPER_KIT } from './Shirt';

type Role = 'player' | 'coach';

/** Shirt width on the near goal line. Shirts further away are scaled down from it. */
const SHIRT = 'clamp(4.25rem, 7.4vw, 7.25rem)';

const width = (scale: number) => `calc(${SHIRT} * ${scale.toFixed(3)})`;

export default function OpenSpot({ children, backdrop }: { children: React.ReactNode; backdrop: React.ReactNode }) {
  const [openId, setOpenId] = useState('lb');
  const [role, setRole] = useState<Role>('player');

  const open = POSITIONS.find((p) => p.id === openId)!;
  const position = open.name.toLowerCase();
  const query = new URLSearchParams({ position: open.name });
  const lit = project(open.x, open.y);

  return (
    <>
      <div className="sky relative">
        {backdrop}
        <div className="page relative z-20 grid items-start gap-x-14 gap-y-8 pb-24 pt-10 sm:pt-12 lg:grid-cols-[1fr_21rem] lg:pb-24">
          <div>{children}</div>

          <div className="rounded-2xl bg-white p-5 text-socal-ink shadow-lift">
            <fieldset>
              <legend className="sr-only">Are you a player or a coach?</legend>
              <div className="grid grid-cols-2 rounded-xl bg-socal-mist p-1">
                {(['player', 'coach'] as const).map((value) => (
                  <label key={value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="role"
                      value={value}
                      checked={role === value}
                      onChange={() => setRole(value)}
                      className="peer sr-only"
                    />
                    <span className="block rounded-lg px-4 py-2 text-center font-semibold text-socal-slate peer-checked:bg-white peer-checked:text-socal-ink peer-checked:shadow-card peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-socal-blue">
                      {value === 'player' ? 'I play' : 'I coach'}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-4 flex items-center gap-4" aria-live="polite">
              <span className="turf flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-xl">
                <Shirt number={open.number} className="h-14 w-14" />
              </span>
              <span>
                <span className="block text-socal-slate">{role === 'player' ? 'Your spot' : 'You need'}</span>
                <span className="block font-display text-[2rem] font-extrabold leading-none">{open.name}</span>
              </span>
            </div>

            <div className="mt-5 grid gap-2.5">
              {role === 'player' ? (
                <>
                  <Link href={`/auth/signup?${query}`} className="btn-primary text-lg">
                    Sign up as {aOrAn(position)}
                  </Link>
                  <Link href="/posts" className="btn-outline">
                    See tryouts
                  </Link>
                </>
              ) : (
                <>
                  <Link href={`/players?${query}`} className="btn-primary text-lg">
                    Find {aOrAn(position)}
                  </Link>
                  <Link href="/posts/create" className="btn-outline">
                    Post an open spot
                  </Link>
                </>
              )}
            </div>
            <p className="mt-3 text-center text-sm text-socal-slate">Tap a shirt on the field to change position</p>
          </div>
        </div>
      </div>

      <fieldset className="relative h-[clamp(22rem,33vw,33rem)]">
        <legend className="sr-only">Choose the open position</legend>
        <PitchFloor />

        {/* Far goal */}
        <svg
          viewBox="0 0 100 34"
          className="absolute bottom-full left-1/2 w-[clamp(4rem,7.5vw,7rem)] -translate-x-1/2 translate-y-px"
          fill="none"
          aria-hidden="true"
        >
          <path d="M14 34 18 8h64l4 26M30 8l-3 26M42 8l-1 26M54 8v26M66 8l2 26M76 8l4 26M17 16h66M16 24h69" stroke="#fff" strokeOpacity=".4" strokeWidth="1" />
          <path d="M3 34V3h94v31" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>

        {/* The light follows the open spot. */}
        <div
          className="beam pointer-events-none absolute z-10 -translate-x-1/2"
          style={{ left: `${lit.left}%`, top: `${lit.top}%`, width: width(lit.scale * 1.9) }}
          aria-hidden="true"
        >
          <div
            className="absolute bottom-0 left-0 h-[30rem] w-full"
            style={{
              background: 'linear-gradient(transparent, rgb(255 226 130 / .42))',
              clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0 100%)',
            }}
          />
          <div
            className="absolute left-0 top-0 aspect-[3.4/1] w-full -translate-y-1/2 rounded-[50%]"
            style={{ background: 'radial-gradient(closest-side, rgb(255 236 160 / .95), rgb(255 226 130 / .5))' }}
          />
        </div>

        {POSITIONS.map((p, i) => {
          const isOpen = p.id === openId;
          const spot = project(p.x, p.y);
          return (
            <label
              key={p.id}
              className="group absolute z-10 -translate-x-1/2 -translate-y-full cursor-pointer before:absolute before:-inset-2 before:content-['']"
              style={{ left: `${spot.left}%`, top: `${spot.top}%`, width: width(spot.scale) }}
            >
              <input
                type="radio"
                name="open-position"
                value={p.id}
                checked={isOpen}
                onChange={() => setOpenId(p.id)}
                className="peer sr-only"
              />
              <span
                className="absolute bottom-0 left-1/2 aspect-[4/1] w-[86%] -translate-x-1/2 translate-y-1/2 rounded-[50%] bg-socal-night/35 blur-[2px]"
                hidden={isOpen}
              />
              <span
                className="shirt-in relative block rounded-xl peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white"
                style={{ '--i': i } as React.CSSProperties}
              >
                <Shirt
                  number={p.number}
                  kit={isOpen ? undefined : p.id === 'gk' ? KEEPER_KIT : HOME_KIT}
                  className={`w-full drop-shadow-sm transition-transform duration-200 group-hover:-translate-y-1 ${isOpen ? 'open-shirt' : ''}`}
                />
              </span>
              <span
                className={`absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap font-semibold leading-none ${
                  isOpen ? 'rounded-md bg-socal-bib px-2 py-1 text-sm text-socal-ink' : 'text-xs text-white sm:text-sm'
                }`}
              >
                <span aria-hidden="true">{isOpen ? 'Open' : p.short}</span>
                <span className="sr-only">{p.name}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
    </>
  );
}
