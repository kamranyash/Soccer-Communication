'use client';

import { useEffect, useState } from 'react';
import { useBall } from '../BallField';
import Photo from '../Photo';
import Shirt, { type Kit } from '../Shirt';

/** Nobody matches at a pickup game. */
const KITS: Kit[] = [
  { body: '#FFFFFF', sleeve: '#1A56DB', number: '#0B1636' },
  { body: '#D21F3C', sleeve: '#FFFFFF', number: '#FFFFFF' },
  { body: '#38B0E8', sleeve: '#FFFFFF', number: '#0B1636' },
  { body: '#0B1636', sleeve: '#FFC53D', number: '#FFFFFF' },
  { body: '#FF7A3D', sleeve: '#FFFFFF', number: '#0B1636' },
  { body: '#FFFFFF', sleeve: '#0B8F7A', number: '#0B1636' },
  { body: '#6D4BC3', sleeve: '#FFC53D', number: '#FFFFFF' },
  { body: '#FFC53D', sleeve: '#0B1636', number: '#0B1636' },
  { body: '#FF6F9C', sleeve: '#E0437A', number: '#0B1636' },
  { body: '#1F9150', sleeve: '#FFFFFF', number: '#FFFFFF' },
];

/** Where each player stands, in percent across and down. The last ones are still open. */
const SPOTS = [
  { x: 33, y: 40, number: 1 },
  { x: 45, y: 16, number: 14 },
  { x: 40, y: 65, number: 5 },
  { x: 58, y: 38, number: 10 },
  { x: 69, y: 13, number: 23 },
  { x: 87, y: 23, number: 7 },
  { x: 91, y: 56, number: 88 },
  { x: 74, y: 61, number: 9 },
  { x: 76, y: 35, number: 11 },
  { x: 57, y: 65, number: 4 },
];
const GOING = 7;

/** An example pickup game to press. Every press fills a spot, and the ball gets passed there. */
export default function PickupField() {
  const [going, setGoing] = useState(GOING);
  const { controls: ball } = useBall();
  useEffect(() => ball?.refresh(), [ball, going]);

  const left = SPOTS.length - going;
  const at = SPOTS[Math.max(going - 1, GOING - 1)];
  const join = () => setGoing((n) => Math.min(n + 1, SPOTS.length));

  return (
    <div className="relative h-full min-h-[18rem] overflow-hidden bg-[#2f4a25] sm:min-h-[26rem]">
      <Photo id="drone" sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0 object-[62%_50%]" />
      <span
        data-roll="via"
        className="absolute hidden aspect-square w-9 -translate-x-1/2 md:block"
        style={{ left: `calc(${at.x}% + 2.6rem)`, top: `calc(${at.y}% + 1rem)` }}
        aria-hidden="true"
      />
      {SPOTS.map((spot, i) => {
        const isIn = i < going;
        return (
          <span
            key={i}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            aria-hidden="true"
          >
            <Shirt
              key={isIn ? 'in' : 'open'}
              number={isIn ? spot.number : null}
              kit={isIn ? KITS[i] : undefined}
              className={`h-[3.25rem] w-[3.25rem] drop-shadow-[0_4px_4px_rgb(0_0_0/0.45)] sm:h-[4.5rem] sm:w-[4.5rem] ${isIn && i >= GOING ? 'joins' : ''}`}
            />
          </span>
        );
      })}

      <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-4 rounded-2xl bg-white p-3.5 pl-4 text-socal-ink shadow-lift sm:inset-x-auto sm:bottom-7 sm:left-[max(2rem,calc((100vw-76rem)/2+2rem))] sm:w-[25rem] sm:p-4 sm:pl-5">
        <div className="min-w-0 leading-snug">
          <p className="font-bold">Saturday, 9:00 AM</p>
          <p role="status" className="text-socal-slate">
            {left ? `${left} more needed` : 'Full. Game on!'}
          </p>
        </div>
        <button type="button" onClick={left ? join : () => setGoing(GOING)} className={`${left ? 'btn-primary' : 'btn-outline'} shrink-0`}>
          {left ? 'I’m in' : 'Play again'}
        </button>
      </div>
    </div>
  );
}
