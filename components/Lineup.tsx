'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { POSITIONS, aOrAn } from '@/lib/options';
import { useBall } from './BallField';
import Photo from './Photo';

type Role = 'player' | 'coach';

/** Where the lines of the photographed field are, in percent of the photo. Our goal is on the left. */
const FIELD = { left: 17, right: 83.6, top: 16.2, bottom: 84.2 };
const place = (x: number, y: number) => ({
  left: FIELD.left + (1 - y / 100) * (FIELD.right - FIELD.left),
  top: FIELD.top + (x / 100) * (FIELD.bottom - FIELD.top),
});

/** Pick the open position on a real field. The ball gets passed to it. */
export default function Lineup() {
  const [openId, setOpenId] = useState('lb');
  const [role, setRole] = useState<Role>('player');
  const { controls: ball } = useBall();
  useEffect(() => ball?.refresh(), [ball, openId]);

  const open = POSITIONS.find((p) => p.id === openId)!;
  const position = open.name.toLowerCase();
  const query = new URLSearchParams({ position: open.name });
  const spot = place(open.x, open.y);

  return (
    <section className="page relative hidden pt-20 md:block">
      <div className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[19rem_1fr]">
        <div>
          <h2 className="text-title">Which spot is open?</h2>
          <p className="mt-3 text-socal-slate">Click a position and the ball goes to it.</p>
          <fieldset className="mt-6 flex gap-5">
            <legend className="sr-only">Are you a player or a coach?</legend>
            {(['player', 'coach'] as const).map((value) => (
              <label key={value} className="flex cursor-pointer items-center gap-2 font-medium">
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                  className="h-4 w-4 accent-socal-blue"
                />
                {value === 'player' ? 'I play' : 'I coach'}
              </label>
            ))}
          </fieldset>
          <div className="mt-5 grid max-w-xs gap-2.5" aria-live="polite">
            {role === 'player' ? (
              <>
                <Link href={`/auth/signup?${query}`} className="btn-primary">
                  Sign up as {aOrAn(position)}
                </Link>
                <Link href="/posts" className="btn-outline">
                  See tryouts
                </Link>
              </>
            ) : (
              <>
                <Link href={`/players?${query}`} className="btn-primary">
                  Find {aOrAn(position)}
                </Link>
                <Link href="/posts/create" className="btn-outline">
                  Post an open spot
                </Link>
              </>
            )}
          </div>
        </div>

        <fieldset className="on-dark relative aspect-[5/3] overflow-hidden rounded-lg bg-socal-night">
          <legend className="sr-only">Choose the open position</legend>
          <div className="absolute inset-0">
            <Photo id="lineup" sizes="(min-width: 1216px) 56rem, 100vw" className="scale-[1.12] !object-fill" />
          </div>
          <span
            data-roll="via"
            className="absolute aspect-square w-[3%] -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${board(spot.left) + 4.4}%`, top: `${board(spot.top) + 1.5}%` }}
            aria-hidden="true"
          />
          {POSITIONS.map((p) => {
            const isOpen = p.id === openId;
            const at = place(p.x, p.y);
            return (
              <label
                key={p.id}
                className="group absolute z-10 flex w-20 -translate-x-1/2 -translate-y-[1.125rem] cursor-pointer flex-col items-center"
                style={{ left: `${board(at.left)}%`, top: `${board(at.top)}%` }}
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
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-extrabold tracking-tight transition-transform group-hover:scale-110 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white ${
                    isOpen ? 'border-[3px] border-dashed border-socal-bib bg-socal-night/60 text-socal-bib' : 'bg-white text-socal-ink'
                  }`}
                >
                  {p.number}
                </span>
                <span
                  className={`mt-1 rounded px-1.5 py-0.5 text-xs font-semibold leading-tight ${
                    isOpen ? 'bg-socal-bib text-socal-ink' : 'bg-socal-night/80 text-white'
                  }`}
                >
                  <span aria-hidden="true">{isOpen ? 'Open' : p.short}</span>
                  <span className="sr-only">{p.name}</span>
                </span>
              </label>
            );
          })}
        </fieldset>
      </div>
    </section>
  );
}

/** The photo is enlarged a little to trim its edges, so points on it move out from the middle. */
function board(percent: number) {
  return 50 + (percent - 50) * 1.12;
}
