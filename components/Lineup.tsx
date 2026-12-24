'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { POSITIONS, aOrAn } from '@/lib/options';
import { useBall } from './BallField';
import Photo from './Photo';

type Role = 'player' | 'coach';

/** Where the lines of the photographed field are, in percent of the photo. Our goal is on the left. */
const FIELD = { left: 17, right: 83.6, top: 16.2, bottom: 84.2 };
/** How far the photo is enlarged on the board. */
const ZOOM = 1.3;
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
          <fieldset className="mt-6 grid max-w-xs grid-cols-2 rounded-lg bg-socal-mist p-1">
            <legend className="sr-only">Are you a player or a coach?</legend>
            {(['player', 'coach'] as const).map((value) => (
              <label key={value} className="cursor-pointer text-center font-semibold">
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                  className="peer sr-only"
                />
                <span className="block rounded px-3 py-2 text-socal-slate transition-colors hover:text-socal-ink peer-checked:bg-socal-night peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-socal-blue">
                  {value === 'player' ? 'I play' : 'I coach'}
                </span>
              </label>
            ))}
          </fieldset>
          <div className="mt-3 grid max-w-xs gap-2.5" aria-live="polite">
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

        <fieldset className="on-dark relative aspect-[1800/1055] overflow-hidden rounded-lg bg-socal-night">
          <legend className="sr-only">Choose the open position</legend>
          <div className="absolute inset-0" style={{ transform: `scale(${ZOOM})` }}>
            <DrawnField />
            <Photo id="lineup" sizes="(min-width: 1216px) 68rem, 130vw" className="relative brightness-[1.3] saturate-[1.1]" />
          </div>
          <span
            data-roll="via"
            className="absolute aspect-square w-[3%] -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${board(spot.left) + 5}%`, top: `${board(spot.top) + 1.5}%` }}
            aria-hidden="true"
          />
          {POSITIONS.map((p) => {
            const isOpen = p.id === openId;
            const at = place(p.x, p.y);
            return (
              <label
                key={p.id}
                className="group absolute z-10 flex w-20 -translate-x-1/2 -translate-y-6 cursor-pointer flex-col items-center"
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
                <span className="relative block h-12 w-[3.25rem] rounded-lg transition-transform duration-150 group-hover:-translate-y-1 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white">
                  <Shirt look={isOpen ? 'open' : p.id === 'gk' ? 'keeper' : 'team'} />
                  <span
                    className={`absolute inset-x-0 top-[0.8rem] text-center text-lg font-extrabold leading-none tracking-tight ${
                      isOpen ? 'text-socal-bib' : p.id === 'gk' ? 'text-white' : 'text-socal-ink'
                    }`}
                  >
                    {p.number}
                  </span>
                </span>
                <span
                  className={`mt-0.5 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-bold leading-tight ${
                    isOpen ? 'bg-socal-bib text-socal-ink' : 'bg-socal-night/80 text-white'
                  }`}
                >
                  <span aria-hidden="true">{isOpen ? `${p.short} open` : p.short}</span>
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

/** The photo is enlarged to trim the paths around the field, so points on it move out from the middle. */
function board(percent: number) {
  return 50 + (percent - 50) * ZOOM;
}

/** The keeper wears a different color, as in a match. The open spot is an empty shirt. */
function Shirt({ look }: { look: 'team' | 'keeper' | 'open' }) {
  const colors = {
    team: 'fill-white stroke-socal-night/30',
    keeper: 'fill-socal-blue stroke-white/40',
    open: 'fill-socal-night/70 stroke-socal-bib',
  }[look];
  return (
    <svg viewBox="0 0 52 48" className="h-full w-full drop-shadow-[0_3px_3px_rgb(0_0_0/0.45)]" aria-hidden="true">
      <path
        d="M19 4C21 9 31 9 33 4L41 7L50 18L42 25L39 22V43Q39 45 37 45H15Q13 45 13 43V22L10 25L2 18L11 7Z"
        className={colors}
        strokeWidth={look === 'open' ? 2.5 : 1}
        strokeDasharray={look === 'open' ? '5 3.5' : undefined}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Shows until the photo loads, and stays if it never does. Its lines match the lines in the photo. */
function DrawnField() {
  return (
    <svg viewBox="0 0 1800 1055" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="255" y="133" width="1305" height="800" fill="#28591F" />
      <g fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3">
        <path d="M302 182H1517V886H302ZM908 182V886M302 313H480V757H302M302 435H359V635H302M1517 310H1336V754H1517M1517 431H1458V631H1517" />
        <path d="M480 453A101 101 0 0 1 480 614M1336 453A101 101 0 0 0 1336 611" />
        <circle cx="908" cy="533" r="101" />
      </g>
    </svg>
  );
}
