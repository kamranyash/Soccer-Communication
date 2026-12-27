'use client';

import { useState } from 'react';
import { LogoMark } from '@/components/Logo';
import { DAY_GOAL } from '@/lib/play-rules';
import BallIcon from './BallIcon';
import Penalties from './Penalties';
import { usePlay } from './PlayProvider';

const NUMBERS = ['No', 'One', 'Two', 'Three', 'Four', 'Five'];

/** What the bear has to say about today. */
function useDare(run: number) {
  const { goals, doneToday, streakNow, best } = usePlay();
  if (!doneToday && !goals) {
    return streakNow ? `Five goals past the bear makes it ${streakNow + 1} days in a row.` : 'Put five past the bear and your streak starts today.';
  }
  if (!doneToday) return `${NUMBERS[DAY_GOAL - goals]} more and today’s done.`;
  if (run >= best && run > 2) return 'That’s your best run yet. Don’t stop now.';
  return best > 2 ? `Today’s done. Your best run is ${best}. Beat it.` : 'Today’s done. Now see how many you can get in a row.';
}

/** The top of a member's home page: hello, today's score and the game itself. */
export default function Kickoff({ hello, name, stripe, above }: { hello: string; name: string; stripe: string; above?: React.ReactNode }) {
  const { goals, saves, doneToday } = usePlay();
  const [run, setRun] = useState(0);
  const dare = useDare(run);

  return (
    <section className="on-dark relative overflow-hidden bg-[#0c1311] text-white">
      <div className="page pointer-events-none relative z-20 pt-6 *:pointer-events-auto lg:absolute lg:inset-x-0 lg:top-0 lg:pt-8">
        {above && <div className="mb-5 w-fit max-w-full">{above}</div>}
        <div className="flex flex-col gap-x-10 gap-y-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-[clamp(2rem,3.9vw,3.5rem)] leading-none tracking-[-0.045em] [overflow-wrap:anywhere]">{hello}</h1>
            <p className="mt-2 text-lg font-medium leading-snug lg:max-w-[24ch] xl:max-w-none">{dare}</p>
          </div>

          <div className="w-full shrink-0 sm:w-auto">
            {/* Like the score in the corner of a match on TV. */}
            <div className="flex h-12 w-full overflow-hidden rounded-md bg-white text-lg font-bold text-socal-ink sm:w-auto sm:min-w-[21rem] sm:max-w-[30rem]">
              <span className="w-2 shrink-0" style={{ background: stripe }} />
              {/* Long names get two smaller lines, never cut short. */}
              <span className={`flex min-w-0 flex-auto items-center px-3 [overflow-wrap:break-word] ${name.length > 11 ? 'text-[0.9375rem] leading-[1.1]' : ''}`}>
                {name}
              </span>
              <span className="flex w-12 shrink-0 items-center justify-center bg-socal-bib font-display text-2xl font-extrabold tabular-nums">
                <span key={goals} className="pop">
                  {goals}
                </span>
              </span>
              <span className="flex w-12 shrink-0 items-center justify-center bg-socal-night font-display text-2xl font-extrabold tabular-nums text-white">
                <span key={saves} className="pop">
                  {saves}
                </span>
              </span>
              <span className="flex shrink-0 grow items-center gap-2 px-3">
                <LogoMark className="h-7 w-7 shrink-0" />
                <span className="max-[359px]:sr-only">Bear</span>
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-2" aria-hidden="true">
              {Array.from({ length: DAY_GOAL }, (_, i) => (
                <span key={i} className={i < goals ? 'pop' : 'text-white/60'}>
                  <BallIcon on={i < goals} className="h-7 w-7" />
                </span>
              ))}
              <span className="ml-1 font-semibold">{doneToday ? 'Done for today' : `${goals} of ${DAY_GOAL} today`}</span>
            </div>
          </div>
        </div>
      </div>
      <div className={`max-lg:-mt-2 ${above ? 'lg:pt-14' : ''}`}>
        <Penalties runRef={setRun} />
      </div>
    </section>
  );
}
