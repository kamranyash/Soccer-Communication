'use client';

import BallIcon from './BallIcon';
import { usePlay } from './PlayProvider';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Days in a row with five goals, and this week at a glance. */
export default function Streak() {
  const { streakNow, longest, week, day, career, doneToday } = usePlay();
  return (
    <div className="flex h-full flex-col justify-between gap-5 rounded-2xl bg-socal-blue p-5 text-white">
      <div className="flex items-end justify-between gap-4">
        <p className="flex items-end gap-3">
          <span key={streakNow} className="pop block font-display text-[4.5rem] font-extrabold leading-[0.78] tracking-[-0.06em]">
            {streakNow}
          </span>
          <span className="text-lg font-bold leading-tight">
            {streakNow === 1 ? 'day' : 'days'}
            <br />
            in a row
          </span>
        </p>
        <p className="text-right font-semibold leading-snug">
          {career} {career === 1 ? 'goal' : 'goals'} in all
          {longest > streakNow && <span className="block">Longest: {longest} days</span>}
        </p>
      </div>
      <ol className="flex justify-between" aria-label="This week">
        {week.map((d, i) => (
          <li key={d.day} className="flex flex-col items-center gap-1.5">
            <span
              className={`grid h-9 w-9 place-items-center rounded-full ${
                d.done ? '' : d.day === day ? 'text-socal-bib' : d.day < day ? 'text-white/45' : 'text-white/70'
              }`}
            >
              <span key={String(d.done)} className={d.done ? 'pop' : ''}>
                <BallIcon on={d.done} className="h-9 w-9" />
              </span>
            </span>
            <span className={`text-sm font-bold ${d.day === day ? 'rounded bg-socal-bib px-1.5 text-socal-ink' : ''}`} aria-hidden="true">
              {LETTERS[i]}
            </span>
            <span className="sr-only">
              {NAMES[i]}
              {d.done ? ', done' : d.day === day && !doneToday ? ', not done yet' : ''}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
