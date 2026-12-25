'use client';

import { useEffect, useRef, useState } from 'react';
import { BEAR_INK, BEAR_NOSE, BEAR_PATCHES, BEAR_SEAMS, BEAR_YELLOW } from '@/lib/bear';

type Mood = 'watching' | 'hiding' | 'peeking';

/** The Ball Bear reads along as you type your email and covers its eyes for your password. */
export default function AuthBear() {
  const bear = useRef<SVGSVGElement>(null);
  const [mood, setMood] = useState<Mood>('watching');
  const [look, setLook] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const page = bear.current!.closest('[data-auth]')!;
    const follow = () => {
      // The Show button sits right after the password it belongs to.
      const active = document.activeElement;
      const field = active instanceof HTMLButtonElement ? active.previousElementSibling : active;
      if (!(field instanceof HTMLInputElement) || !page.contains(field)) {
        setMood('watching');
        setLook({ x: 0, y: 0 });
      } else if (field.autocomplete.includes('password')) {
        setMood(field.type === 'text' ? 'peeking' : 'hiding');
        setLook({ x: 0, y: 2 });
      } else {
        setMood('watching');
        setLook({ x: Math.min(field.value.length, 30) / 5 - 3, y: 3.2 });
      }
    };
    // After the page has handled the event, so a pressed "Show" has already changed the field.
    const soon = () => setTimeout(follow);
    const events = ['focusin', 'focusout', 'input', 'click'];
    events.forEach((name) => page.addEventListener(name, soon));
    return () => events.forEach((name) => page.removeEventListener(name, soon));
  }, []);

  const paw = (side: 'left' | 'right') => {
    const x = side === 'left' ? 33 : 67;
    const lift = mood === 'hiding' ? 0 : mood === 'peeking' ? (side === 'left' ? 0 : 17) : 100;
    return (
      <g style={{ transform: `translateY(${lift}px)`, transition: 'transform 0.32s cubic-bezier(0.3, 1.3, 0.5, 1)' }}>
        <g transform={`rotate(${side === 'left' ? 26 : -26} ${x} 44)`}>
          <path d={`M${x - 12.5} 170V44a12.5 12.5 0 0 1 25 0V170Z`} fill={BEAR_YELLOW} stroke={BEAR_INK} strokeWidth="2.6" />
          <path d={`M${x - 4.5} 32.5v7M${x + 4.5} 32.5v7`} stroke={BEAR_INK} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </g>
    );
  };

  return (
    <svg ref={bear} viewBox="-13 -8 126 126" className="h-full w-full" fill={BEAR_INK} aria-hidden="true">
      {[20.5, 79.5].map((x) => (
        <g key={x}>
          <circle cx={x} cy="27.5" r="15" fill={BEAR_YELLOW} />
          <circle cx={x} cy="27.5" r="6.8" />
        </g>
      ))}
      <circle cx="50" cy="57" r="37" fill={BEAR_YELLOW} />
      <path d={BEAR_PATCHES} />
      <g stroke={BEAR_INK} strokeLinecap="round" strokeLinejoin="round">
        <path d={BEAR_NOSE} strokeWidth="3" />
        <path d={BEAR_SEAMS} fill="none" strokeWidth="3.6" />
      </g>
      <g style={{ transform: `translate(${look.x}px, ${look.y}px)`, transition: 'transform 0.2s ease-out' }}>
        <circle cx="33" cy="42.5" r="5" />
        <circle cx="67" cy="42.5" r="5" />
      </g>
      {paw('left')}
      {paw('right')}
    </svg>
  );
}
