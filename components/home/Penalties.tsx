'use client';

import { useEffect, useRef, useState } from 'react';
import Keeper from '@/components/Keeper';
import Photo from '@/components/Photo';
import { drawBall, roll, type Quat } from '@/lib/ball';
import { DAY_GOAL } from '@/lib/play-rules';
import { usePlay } from './PlayProvider';

type Phase = 'ready' | 'flying' | 'goal' | 'saved';
type Spot = { x: number; y: number; r: number };

const COLUMNS = ['left', 'middle', 'right'];
const ROWS = ['high', 'low'];
/** Half the bear's width, as a part of the goal's. */
const BEAR = 0.085;
const START: Quat = [0.35, 0.5, 0.2, 0.75];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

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

const COLORS = ['#FFD43B', '#FFFFFF', '#1A56DB', '#FF7A3D', '#38B0E8'];

/** Paper thrown from the stands when the day's five are in. */
function throwPaper(canvas: HTMLCanvasElement) {
  const box = canvas.getBoundingClientRect();
  const ctx = canvas.getContext('2d')!;
  canvas.width = box.width;
  canvas.height = box.height;
  const bits = Array.from({ length: Math.round(clamp(box.width / 9, 50, 150)) }, (_, i) => ({
    x: Math.random() * box.width,
    y: -Math.random() * box.height * 0.7 - 10,
    vx: (Math.random() - 0.5) * 60,
    vy: 150 + Math.random() * 190,
    turn: Math.random() * 6,
    spin: (Math.random() - 0.5) * 9,
    w: 6 + Math.random() * 7,
    color: COLORS[i % COLORS.length],
  }));
  let last = performance.now();
  const end = last + 4200;
  const tick = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (now > end) return;
    ctx.globalAlpha = clamp((end - now) / 700, 0, 1);
    for (const b of bits) {
      b.x += (b.vx + Math.sin(b.turn) * 40) * dt;
      b.y += b.vy * dt;
      b.turn += b.spin * dt;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.turn);
      ctx.scale(1, Math.cos(b.turn * 1.7));
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.w / 2, -b.w / 3, b.w, b.w * 0.66);
      ctx.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * Penalties against the bear, played on the photo at the top of a member's home page. He paces along his
 * line, quicker with every goal in a row, and dives from wherever he is, so the trick is to pick your moment.
 */
export default function Penalties({ runRef }: { runRef?: (run: number) => void }) {
  const play = usePlay();
  const stage = useRef<HTMLDivElement>(null);
  const goal = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const grip = useRef<HTMLSpanElement>(null);
  const bear = useRef<HTMLDivElement>(null);
  const net = useRef<SVGPathElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<Phase>('ready');
  const [shout, setShout] = useState('');
  const [said, setSaid] = useState('');
  const [dive, setDive] = useState<{ x: number; high: boolean } | null>(null);

  // Read every frame, so these live outside React.
  const live = useRef({
    phase: 'ready' as Phase,
    run: 0,
    calm: false,
    keeper: 0.5,
    beat: 0,
    held: null as number | null,
    ball: { x: 0, y: 0, r: 20 } as Spot,
    q: START,
    seen: true,
  });
  const go = (next: Phase) => {
    live.current.phase = next;
    setPhase(next);
  };

  /** Where things are, in pixels from the top left of the stage. */
  const measure = () => {
    const box = stage.current!.getBoundingClientRect();
    const mouth = goal.current!.getBoundingClientRect();
    const at = spot.current!.getBoundingClientRect();
    return {
      mouth: { x: mouth.left - box.left, y: mouth.top - box.top, w: mouth.width, h: mouth.height },
      home: { x: at.left - box.left + at.width / 2, y: at.top - box.top + at.height / 2, r: at.width / 2 },
    };
  };

  const paint = (to: Spot, height = 0) => {
    const c = canvas.current;
    if (!c) return;
    const me = live.current;
    me.q = roll(me.q, to.x - me.ball.x, to.y - me.ball.y || 0.001, to.r);
    me.ball = to;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const half = Math.ceil(c.offsetWidth / 2);
    if (c.width !== half * 2 * density) c.width = c.height = half * 2 * density;
    const ctx = c.getContext('2d')!;
    ctx.setTransform(density, 0, 0, density, c.width / 2, c.height / 2);
    ctx.clearRect(-half, -half, half * 2, half * 2);
    drawBall(ctx, to.r, me.q);
    c.style.transform = `translate3d(${to.x - half}px, ${to.y - half}px, 0)`;
    const lift = clamp(1 - height / 220, 0.2, 1);
    shadow.current!.style.transform = `translate3d(${to.x}px, ${to.y + height + to.r * 0.92}px, 0) translate(-50%, -50%) scale(${(to.r / 50) * lift})`;
    shadow.current!.style.opacity = String(lift);
    grip.current!.style.transform = `translate3d(${to.x}px, ${to.y}px, 0) translate(-50%, -50%)`;
  };

  /** Flies the ball somewhere. `height` is how far off the ground it ends up, for its shadow. */
  const fly = (to: Spot, ms: number, { bend = 0, height = 0, hop = 0 } = {}) =>
    new Promise<void>((done) => {
      const from = live.current.ball;
      const start = performance.now();
      const tick = (now: number) => {
        if (!canvas.current) return;
        const t = clamp((now - start) / ms, 0, 1);
        const e = 1 - (1 - t) ** 2.1;
        const up = Math.abs(Math.sin(t * Math.PI * 2)) * hop * (1 - t);
        paint(
          { x: from.x + (to.x - from.x) * e + Math.sin(t * Math.PI) * bend, y: from.y + (to.y - from.y) * e - up, r: from.r + (to.r - from.r) * e },
          height * e + up
        );
        if (t < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });

  const ripple = (cx: number, cy: number) => {
    const start = performance.now();
    const tick = (time: number) => {
      const t = (time - start) / 1000;
      if (!net.current) return;
      if (t > 1.1) return net.current.setAttribute('d', STILL_NET);
      net.current.setAttribute('d', netPath(cx, cy, 15 * Math.exp(-3.4 * t) * Math.cos(t * 17)));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /** `x` and `y` run from 0 to 1 across and down the goal. Outside that it misses. */
  async function shoot(x: number, y: number) {
    const me = live.current;
    if (me.phase !== 'ready') return;
    const { mouth, home } = measure();
    // Nobody hits it perfectly, so going for the very corner is a risk.
    const aim = { x: x + (Math.random() - 0.5) * 0.05, y: y + (Math.random() - 0.5) * 0.08 };
    const wide = aim.x < 0.015 || aim.x > 0.985 || aim.y < 0.02;
    const r = mouth.h * 0.13;
    const to = { x: mouth.x + aim.x * mouth.w, y: Math.min(mouth.y + aim.y * mouth.h, mouth.y + mouth.h - r), r };

    const high = aim.y < 0.42;
    const reach = BEAR + 0.105 + Math.min(me.run, 12) * 0.017 - (high ? 0.04 : 0);
    const from = me.keeper;
    const saved = !wide && Math.abs(aim.x - from) < reach;
    const lands = saved ? clamp(aim.x, 0.08, 0.92) : clamp(from + Math.sign(aim.x - from) * reach * 0.9, 0.06, 0.94);

    go('flying');
    setSaid('');
    me.held = from;
    setTimeout(() => {
      me.held = lands;
      setDive({ x: lands, high: high || (!saved && Math.random() < 0.3) });
    }, 90);
    await fly(to, 430, { bend: (0.5 - x) * mouth.w * 0.09, height: Math.max(0, mouth.y + mouth.h - to.y - r) });
    if (!stage.current) return;

    if (wide || saved) {
      const lost = me.run;
      me.run = 0;
      runRef?.(0);
      play.record({ goal: false, run: 0 });
      go('saved');
      setShout(wide ? (aim.y < 0.02 ? 'Over!' : 'Wide!') : 'Saved!');
      setSaid(lost > 2 ? `That run ends at ${lost}.` : '');
      await fly({ x: to.x + (Math.random() - 0.5) * 60, y: mouth.y + mouth.h + home.r, r: (r + home.r) / 2 }, 420, { hop: mouth.h * 0.3 });
    } else {
      me.run++;
      runRef?.(me.run);
      navigator.vibrate?.(18);
      play.record({ goal: true, run: me.run });
      go('goal');
      const finished = play.goals + 1 === DAY_GOAL;
      setShout(finished ? 'That’s five!' : me.run > 2 ? `${me.run} in a row!` : 'Goal!');
      ripple(aim.x * 300, Math.max(8, aim.y * 100));
      if (finished && !me.calm && paper.current) throwPaper(paper.current);
      await fly({ ...to, y: mouth.y + mouth.h - r }, 420, { hop: mouth.h * 0.12 });
      await wait(finished ? 900 : 260);
    }
    if (!stage.current) return;
    setDive(null);
    me.held = null;
    await fly(measure().home, 380, { hop: 26 });
    if (!stage.current) return;
    setShout('');
    go('ready');
  }
  const shootRef = useRef(shoot);
  useEffect(() => {
    shootRef.current = shoot;
  });

  useEffect(() => {
    const me = live.current;
    const box = stage.current!;
    const settle = () => {
      if (me.phase !== 'ready' || !stage.current) return;
      me.ball = measure().home;
      paint(me.ball);
    };
    settle();
    const resized = new ResizeObserver(settle);
    resized.observe(box);

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const calm = () => (me.calm = motion.matches);
    calm();
    motion.addEventListener('change', calm);

    // The bear paces his line. For anyone who asked for less motion he stands still, somewhere new each time.
    let raf = 0;
    let last = performance.now();
    let stood = 0.5;
    const pace = (now: number) => {
      raf = requestAnimationFrame(pace);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!bear.current || !me.seen) return;
      const run = Math.min(me.run, 12);
      if (me.held === null) {
        me.beat += dt * (1.5 + run * 0.2);
        const to = 0.5 + Math.sin(me.beat) * (0.2 + run * 0.007) + Math.sin(me.beat * 2.3) * 0.06;
        me.keeper = me.calm ? stood : me.keeper + (to - me.keeper) * Math.min(1, dt * 9);
      } else {
        me.keeper += (me.held - me.keeper) * Math.min(1, dt * 13);
        if (me.calm) stood = 0.3 + Math.random() * 0.4;
      }
      bear.current.style.left = `${me.keeper * 100}%`;
      if (me.held === null && !me.calm) bear.current.style.setProperty('--lean', `${(Math.cos(me.beat) * 7).toFixed(1)}deg`);
    };
    raf = requestAnimationFrame(pace);
    const seen = new IntersectionObserver(([entry]) => (me.seen = entry.isIntersecting));
    seen.observe(box);

    // A flick of the ball itself: its direction and speed decide where it goes.
    const ball = grip.current!;
    let trace: { x: number; y: number; t: number }[] = [];
    const down = (e: PointerEvent) => {
      if (me.phase !== 'ready') return;
      ball.setPointerCapture(e.pointerId);
      trace = [{ x: e.clientX, y: e.clientY, t: e.timeStamp }];
    };
    const move = (e: PointerEvent) => {
      if (!trace.length) return;
      trace.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
      trace = trace.filter((p) => e.timeStamp - p.t < 110);
    };
    const up = (e: PointerEvent) => {
      const first = trace[0];
      trace = [];
      if (!first || me.phase !== 'ready') return;
      const ms = Math.max(8, e.timeStamp - first.t);
      const [vx, vy] = [((e.clientX - first.x) / ms) * 1000, ((e.clientY - first.y) / ms) * 1000];
      if (vy > -260) return;
      const { mouth, home } = measure();
      const rise = home.y - (mouth.y + mouth.h * 0.5);
      const power = Math.min(1, (Math.hypot(vx, vy) - 260) / 3800);
      shootRef.current((home.x + (vx / -vy) * rise - mouth.x) / mouth.w, 0.92 - power);
    };
    ball.addEventListener('pointerdown', down);
    ball.addEventListener('pointermove', move);
    ball.addEventListener('pointerup', up);
    return () => {
      cancelAnimationFrame(raf);
      resized.disconnect();
      seen.disconnect();
      motion.removeEventListener('change', calm);
      ball.removeEventListener('pointerdown', down);
      ball.removeEventListener('pointermove', move);
      ball.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <div className="relative left-1/2 aspect-[165/81] w-[165%] -translate-x-1/2 overflow-hidden sm:aspect-[100/47] sm:w-full lg:aspect-[100/46]">
      {/* The photo keeps its shape, so the goal in it is always at the same percentages. */}
      <div ref={stage} className="absolute inset-x-0 top-0 aspect-[3/2] select-none">
        <Photo id="goal" sizes="(max-width: 639px) 165vw, 100vw" eager described />
        <div className="absolute inset-x-0 top-0 h-[24%] bg-gradient-to-b from-[#0c1311] to-transparent lg:h-[30%]" />

        <div ref={goal} data-goal className="absolute bottom-[52.2%] left-[23.1%] right-[23.4%] top-[21.3%]">
          <svg
            viewBox="0 0 300 100"
            preserveAspectRatio="none"
            className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${phase === 'goal' ? 'opacity-100' : 'opacity-0'}`}
            fill="none"
            aria-hidden="true"
          >
            <path ref={net} d={STILL_NET} stroke="#fff" strokeOpacity=".45" strokeWidth=".6" />
          </svg>

          <div ref={bear} className="absolute bottom-0 left-1/2 w-[17%] -translate-x-1/2">
            <div
              className="origin-bottom transition-transform duration-[260ms] ease-out"
              style={{ transform: dive ? `translateY(${dive.high ? -62 : -6}%) rotate(${Math.round((dive.x - 0.5) * 170)}deg)` : 'rotate(var(--lean, 0deg))' }}
            >
              <Keeper mood={phase === 'goal' ? 'beaten' : dive ? 'diving' : 'ready'} />
            </div>
          </div>

          <div className={`absolute inset-0 z-20 grid grid-cols-3 grid-rows-2 ${phase === 'ready' ? '' : 'pointer-events-none'}`}>
            {ROWS.flatMap((row, j) =>
              COLUMNS.map((column, i) => (
                <button
                  key={row + column}
                  type="button"
                  aria-label={`Shoot ${row} ${column}`}
                  className="group flex cursor-crosshair touch-manipulation items-center justify-center focus-visible:outline-none"
                  onClick={(e) => {
                    const mouth = goal.current!.getBoundingClientRect();
                    // Pressed with a keyboard, so there's no point to go by.
                    if (e.detail === 0) shoot([0.14, 0.5, 0.86][i], j ? 0.75 : 0.22);
                    else shoot((e.clientX - mouth.left) / mouth.width, (e.clientY - mouth.top) / mouth.height);
                  }}
                >
                  <span className="aspect-square h-1/2 max-h-12 rounded-full border-[3px] border-dashed border-socal-bib opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Where the ball waits: clear of the tiles that overlap the bottom of the photo. */}
        <span ref={spot} className="absolute left-1/2 top-[52%] aspect-square w-[8%] -translate-x-1/2 sm:w-[5.4%]" aria-hidden="true" />
        <span
          ref={shadow}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[26px] w-[100px] rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.6),transparent)]"
        />
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-10 h-[9%] w-[6%] max-sm:h-[13%] max-sm:w-[8.7%]" />
        <span ref={grip} aria-hidden="true" className="absolute left-0 top-0 z-20 h-20 w-20 cursor-grab touch-none rounded-full active:cursor-grabbing" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[16%] z-30 flex flex-col items-center text-center lg:top-[21%]">
        {shout && (
          <span
            key={shout + phase}
            className={`shout font-display text-[clamp(2.75rem,7.5vw,6.5rem)] font-extrabold leading-none tracking-[-0.055em] [paint-order:stroke] [-webkit-text-stroke:0.13em_#0B1636] ${
              phase === 'goal' ? 'text-socal-bib' : 'text-white'
            }`}
          >
            {shout}
          </span>
        )}
        {said && <span className="mt-2 rounded-md bg-socal-night px-3 py-1 font-semibold">{said}</span>}
      </div>
      <p className="sr-only" aria-live="polite">
        {shout && `${shout} ${said} ${play.goals} today.`}
      </p>
      <canvas ref={paper} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 h-full w-full" />
    </div>
  );
}
