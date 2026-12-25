'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useBall } from './BallField';
import Keeper from './Keeper';
import Photo from './Photo';

type Phase = 'waiting' | 'ready' | 'flying' | 'goal' | 'saved';

const COLUMNS = ['left', 'middle', 'right'];
const ROWS = ['high', 'low'];

/** The net, 300 by 100. A shot at `cx, cy` pushes it back by `push`. */
function netPath(cx = 0, cy = 0, push = 0) {
  const at = (x: number, y: number) => {
    const near = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 900) * push;
    return `${(x + (x - cx) * near * 0.022).toFixed(1)} ${(y + near + (y - cy) * near * 0.022).toFixed(1)}`;
  };
  const line = (points: string[]) => `M${points.join('L')}`;
  const across = Array.from({ length: 31 }, (_, i) => i * 10);
  const downs = Array.from({ length: 11 }, (_, i) => i * 10);
  return [...downs.map((y) => line(across.map((x) => at(x, y)))), ...across.map((x) => line(downs.map((y) => at(x, y))))].join('');
}
const STILL_NET = netPath();

/** The end of the ball's route: one penalty against the bear. */
export default function Shootout() {
  const { controls: ball, live } = useBall();
  const goal = useRef<HTMLDivElement>(null);
  const net = useRef<SVGPathElement>(null);
  const [phase, setPhase] = useState<Phase>('waiting');
  const [status, setStatus] = useState('');
  const [score, setScore] = useState({ goals: 0, shots: 0 });
  const [dive, setDive] = useState<{ x: number; high: boolean } | null>(null);

  const ripple = (cx: number, cy: number) => {
    const start = performance.now();
    const tick = (time: number) => {
      const t = (time - start) / 1000;
      if (!net.current) return;
      if (t > 1.3) return net.current.setAttribute('d', STILL_NET);
      net.current.setAttribute('d', netPath(cx, cy, 15 * Math.exp(-3.4 * t) * Math.cos(t * 17)));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /** `x` and `y` run from 0 to 1 across and down the goal. Outside that it misses. */
  async function shoot(x: number, y: number) {
    if (!ball || !goal.current || phase !== 'ready') return;
    const mouth = goal.current.getBoundingClientRect();
    const field = goal.current.closest('.isolate')!.getBoundingClientRect();
    const left = mouth.left - field.left;
    const ground = mouth.bottom - field.top;
    const r = mouth.height * 0.13;
    const wide = x < 0.02 || x > 0.98 || y < 0;
    const spot = {
      x: left + (wide ? x : Math.min(0.95, Math.max(0.05, x))) * mouth.width,
      y: ground - r,
      r,
      h: Math.max(0, (1 - y) * mouth.height - r * 1.4),
    };

    // The keeper guesses a side. Everyone scores their first.
    const column = Math.min(2, Math.max(0, Math.floor(x * 3)));
    const guess = Math.floor(Math.random() * 3);
    const saved = !wide && score.shots > 0 && guess === column;
    const away = guess === column && !saved ? (column + 1) % 3 : guess;

    setPhase('flying');
    setStatus('');
    window.setTimeout(() => setDive({ x: saved ? x : (away + 0.5) / 3, high: saved ? y < 0.5 : Math.random() < 0.4 }), 110);
    const shots = score.shots + 1;
    if (!(await ball.move(spot, 520, { bend: (0.5 - x) * 60, ease: (t) => 1 - (1 - t) ** 2.2 }))) return;

    if (wide || saved) {
      setScore({ goals: score.goals, shots });
      setPhase('saved');
      setStatus(wide ? 'Off target. Go again.' : 'Saved! Go again.');
      if (wide && !(await ball.move({ ...spot, y: spot.y - 30, r: r * 0.7, h: 0 }, 420))) return;
      if (!(await ball.returnToSpot(950))) return;
      setDive(null);
      setPhase('ready');
      return;
    }

    ripple(x * 300, Math.max(8, y * 100));
    const goals = score.goals + 1;
    setScore({ goals, shots });
    setPhase('goal');
    setStatus(goals === 1 ? 'Goal! Now go find your team.' : `Goal! That's ${goals} from ${shots}.`);
    if (!(await ball.move({ ...spot, h: 0 }, 620, { bounce: mouth.height * 0.16, ease: (t) => Math.min(1, (t * 2.2) ** 2) }))) return;
    setDive(null);
  }

  async function again() {
    if (!ball) return;
    setStatus('');
    setDive(null);
    setPhase('flying');
    if (await ball.returnToSpot(800)) setPhase('ready');
  }

  const shootRef = useRef(shoot);
  shootRef.current = shoot;

  useEffect(() => {
    if (!ball) return;
    ball.onArrive = (there) => {
      setPhase(there ? 'ready' : 'waiting');
      setDive(null);
      setStatus('');
    };
    ball.onFlick = (vx, vy) => {
      const mouth = goal.current!.getBoundingClientRect();
      const spot = goal.current!.parentElement!.querySelector('[data-roll="spot"]')!.getBoundingClientRect();
      const rise = spot.top - mouth.bottom + mouth.height * 0.5;
      const x = spot.left + spot.width / 2 + (vx / -vy) * rise;
      const power = Math.min(1.12, (Math.hypot(vx, vy) - 350) / 2300);
      shootRef.current((x - mouth.left) / mouth.width, 0.92 - power);
    };
    return () => {
      ball.onArrive = ball.onFlick = null;
    };
  }, [ball]);

  return (
    <section className="on-dark relative overflow-hidden bg-[#0c1311] text-white">
      <div className="page relative z-20 pt-14 text-center sm:pt-20">
        <h2 className="text-hero">Take your shot</h2>
        <p className="mx-auto mt-3 min-h-[3.25rem] max-w-md text-lg font-medium leading-snug sm:text-xl" aria-live="polite">
          {status || (live ? 'Flick the ball at the goal, or tap where you want it to go.' : 'Make a free profile and find a team.')}
        </p>
      </div>

      <div className="relative left-1/2 -mt-10 aspect-[3/2] w-[165%] -translate-x-1/2 overflow-hidden sm:-mt-24 sm:aspect-[16/9] sm:w-full">
        {/* The photo keeps its shape, so the goal in it is always at the same percentages. */}
        <div className="absolute inset-x-0 top-0 aspect-[3/2]">
          <Photo id="goal" sizes="100vw" described />
          <div className="absolute inset-x-0 top-0 h-[16%] bg-gradient-to-b from-[#0c1311] to-transparent" />

          <div ref={goal} data-goal className="absolute bottom-[52.2%] left-[23.1%] right-[23.4%] top-[21.3%]">
            <svg
              viewBox="0 0 300 100"
              preserveAspectRatio="none"
              className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${phase === 'goal' ? 'opacity-100' : 'opacity-0'}`}
              fill="none"
              aria-hidden="true"
            >
              <path ref={net} d={STILL_NET} stroke="#fff" strokeOpacity=".4" strokeWidth=".6" />
            </svg>

            {live ? (
              <div
                className="absolute bottom-0 w-[17%] transition-[left,transform] duration-[420ms] ease-out"
                style={{
                  left: `${(dive?.x ?? 0.5) * 100}%`,
                  transform: dive
                    ? `translate(-50%, ${dive.high ? -70 : -8}%) rotate(${Math.round((dive.x - 0.5) * 190)}deg)`
                    : 'translate(-50%, 0)',
                }}
              >
                <div className={dive || phase === 'goal' ? '' : 'keeper'}>
                  <Keeper mood={dive ? 'diving' : phase === 'goal' ? 'beaten' : 'ready'} />
                </div>
              </div>
            ) : (
              <div className="absolute bottom-0 left-1/2 w-[17%] -translate-x-1/2">
                <Keeper />
              </div>
            )}

            {phase === 'ready' && (
              <div className="absolute inset-0 z-20 grid grid-cols-3 grid-rows-2">
                {ROWS.flatMap((row, j) =>
                  COLUMNS.map((column, i) => (
                    <button
                      key={row + column}
                      type="button"
                      aria-label={`Shoot ${row} ${column}`}
                      className="group flex cursor-crosshair items-center justify-center"
                      onClick={(e) => {
                        const mouth = goal.current!.getBoundingClientRect();
                        if (e.detail === 0) shoot((i + 0.5) / 3, j ? 0.8 : 0.2);
                        else shoot((e.clientX - mouth.left) / mouth.width, (e.clientY - mouth.top) / mouth.height);
                      }}
                    >
                      <span className="aspect-square h-1/2 max-h-12 rounded-full border-[3px] border-dashed border-socal-bib opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <span data-roll="spot" className="absolute left-1/2 top-[58%] aspect-square w-[9%] -translate-x-1/2 sm:w-[6%]" aria-hidden="true" />
          {phase === 'goal' && (
            <button
              type="button"
              onClick={again}
              className="btn absolute left-1/2 top-[53%] z-20 -translate-x-1/2 bg-socal-night text-white hover:bg-socal-blue"
            >
              Shoot again
            </button>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-5 z-20 flex flex-wrap justify-center gap-2.5 px-3 sm:bottom-12 sm:gap-3">
          <p className="basis-full text-center font-semibold text-white sm:hidden">Join as a</p>
          {[
            ['Player', '/auth/signup'],
            ['Parent', '/auth/signup?role=parent'],
            ['Coach', '/auth/signup?role=coach'],
          ].map(([who, href]) => (
            <Link key={who} href={href} aria-label={`Join as a ${who.toLowerCase()}`} className="btn-bib w-[30vw] max-w-[7.5rem] px-0 sm:w-auto sm:max-w-none sm:px-7 sm:text-lg">
              <span>
                <span className="hidden sm:inline">Join as a </span>
                <span className="sm:lowercase">{who}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
