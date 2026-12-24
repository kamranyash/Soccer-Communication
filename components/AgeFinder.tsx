'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ageGroupFor, seasonName } from '@/lib/seasons';

/** Type a birth date, get the age group. Nothing typed here leaves the page. */
export default function AgeFinder({ season }: { season: number }) {
  const [born, setBorn] = useState('');
  const valid = /^(19|20)\d\d-\d\d-\d\d$/.test(born);
  return (
    <div className="panel max-w-2xl !p-5 sm:!p-6">
      <label className="block max-w-[15rem]">
        <span className="field-label">Player’s birth date</span>
        <input type="date" value={born} onChange={(e) => setBorn(e.target.value)} className="field" />
      </label>
      <div aria-live="polite" className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {[season, season + 1].map((year) => {
          const age = valid ? ageGroupFor(born, year) : null;
          return (
            <p key={year}>
              <span className="block text-socal-slate">{seasonName(year)} season</span>
              {age === null ? (
                <span className="text-heading font-extrabold">U__</span>
              ) : age > 19 ? (
                <span className="font-bold">Too old for U19</span>
              ) : age < 6 ? (
                <span className="font-bold">Younger than U6</span>
              ) : (
                <Link href={`/tryouts/u${age}`} className="text-heading font-extrabold text-socal-blue hover:underline">
                  U{age}
                </Link>
              )}
            </p>
          );
        })}
      </div>
    </div>
  );
}
