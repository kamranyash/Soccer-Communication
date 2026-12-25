'use client';

import { useState } from 'react';
import Face from '../Face';
import Photo from '../Photo';

/** Made up, to show what a parent sees. */
const KIDS = [
  { name: 'Mia', about: 'U13, goalkeeper', position: 'Goalkeeper', region: 'Orange County', day: ['Sat', '9'], title: 'Weekend tournament', line: 'Mia can guest play', coach: 'Could Mia play in goal for us on Saturday?' },
  { name: 'Leo', about: 'U9, striker', position: 'Striker', region: 'San Diego County', day: ['Sun', '10'], title: 'Pickup at the park', line: 'Leo is in, 2 more needed', coach: 'Leo did great today. Come to training on Tuesday?' },
  { name: 'Ana', about: 'U16, center mid', position: 'Center mid', region: 'Los Angeles Area', day: ['Tue', '12'], title: 'U16 girls tryout', line: '6:00 PM, bring both jerseys', coach: 'We saw Ana’s clips. Can she make the tryout?' },
];

/** A small working copy of a parent's page: switch between children, or add one. */
export default function FamilyCard() {
  const [count, setCount] = useState(2);
  const [open, setOpen] = useState(0);
  const kid = KIDS[open];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#3f5f2c] p-3.5 sm:p-10">
      <Photo id="cleats" sizes="(min-width: 1024px) 60rem, 100vw" className="absolute inset-0 object-[100%_40%]" />
      <div className="relative max-w-md overflow-hidden rounded-2xl bg-white shadow-lift">
        <div className="on-dark bg-socal-night p-4 text-white sm:p-6">
          <div role="group" aria-label="Example children" className="flex gap-2">
            {KIDS.slice(0, count).map((k, i) => (
              <button
                key={k.name}
                type="button"
                onClick={() => setOpen(i)}
                aria-pressed={i === open}
                className="flex h-11 items-center gap-2 rounded-lg pl-1.5 pr-3 font-semibold text-white ring-1 ring-inset ring-white/35 transition-colors hover:ring-white aria-pressed:bg-white aria-pressed:text-socal-ink sm:pr-3.5"
              >
                <Face isCoach={false} position={k.position} region={k.region} className="h-8 w-8" />
                {k.name}
              </button>
            ))}
            {count < KIDS.length && (
              <button
                type="button"
                onClick={() => {
                  setOpen(count);
                  setCount(count + 1);
                }}
                className="flex h-11 items-center gap-1.5 rounded-lg px-3 font-semibold hover:underline"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M8 2v12M2 8h12" />
                </svg>
                Add
              </button>
            )}
          </div>
          <div aria-live="polite">
            <p className="mt-5 font-display text-heading font-extrabold">Next up for {kid.name}</p>
            <div className="mt-3 flex items-center gap-4">
              <span className="flex w-[4.25rem] shrink-0 flex-col items-center rounded-lg bg-socal-bib py-2 leading-none text-socal-ink">
                <span className="text-sm font-semibold">{kid.day[0]}</span>
                <span className="mt-0.5 font-display text-[1.875rem] font-extrabold tracking-[-0.04em]">{kid.day[1]}</span>
              </span>
              <span className="min-w-0 leading-snug">
                <span className="block text-subheading font-bold">{kid.title}</span>
                <span className="block text-white/85">{kid.line}</span>
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-start gap-3.5 p-4 leading-snug sm:p-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-socal-blue font-bold text-white" aria-hidden="true">
            JR
          </span>
          <p className="min-w-0">
            <span className="block text-sm font-semibold text-socal-slate">Message from a coach</span>
            {kid.coach}
          </p>
        </div>
      </div>
    </div>
  );
}
