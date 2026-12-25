'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { drawBall, roll, type Quat } from '@/lib/ball';

/**
 * The ball that travels down the homepage with the reader.
 *
 * Its route is drawn from the page itself: it starts at `data-roll="start"`, runs down the margin beside each
 * `data-roll="section"`, crosses the screen in the gap between two sections, stops by the open spot on each field it
 * passes (`data-roll="via"`, wide screens only), and ends at `data-roll="spot"`.
 * Scrolling decides how far along the route it is. Everything else (being thrown, passed or shot) moves it
 * off the route by an offset that later springs back to nothing.
 */
export type Move = { x: number; y: number; r: number; h: number };

export type BallControls = {
  /** Moves the ball to a point on the page, `h` pixels off the ground. False if the reader left first. */
  move: (to: Move, ms: number, options?: { bounce?: number; bend?: number; ease?: (t: number) => number }) => Promise<boolean>;
  /** Rolls it back to the end of its route. */
  returnToSpot: (ms: number) => Promise<boolean>;
  /** Reads the route again after the page moves its markers. */
  refresh: () => void;
  /** A flick near the end of the route. Speeds are in pixels a second. */
  onFlick: ((vx: number, vy: number) => void) | null;
  onArrive: ((there: boolean) => void) | null;
};

type Field = { controls: BallControls | null; live: boolean };
const BallContext = createContext<Field>({ controls: null, live: false });
export const useBall = () => useContext(BallContext);

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

const STEP = 5; // pixels between saved points on the route
const DASH = 26; // pixels from one dash of the trail to the next
const SVG = 'http://www.w3.org/2000/svg';

type Refs = {
  root: HTMLDivElement;
  layer: HTMLDivElement;
  canvas: HTMLCanvasElement;
  shadow: HTMLDivElement;
  grip: HTMLDivElement;
  trail: SVGSVGElement;
};

function startBall({ root, layer, canvas, shadow, grip, trail }: Refs) {
  const ctx = canvas.getContext('2d')!;
  const probe = document.createElementNS(SVG, 'path');

  // The route
  let xs: number[] = [];
  let ys: number[] = [];
  let total = 0;
  let sizes: [number, number][] = [];
  let hops: [from: number, to: number, height: number][] = [];
  let stops: { scroll: number; s: number }[] = [];
  let dashes: SVGLineElement[] = [];
  let shown = 0;
  let width = 0;
  let half = 0; // half the canvas, in CSS pixels
  let big = 40;

  // The ball
  let s = 0;
  let speed = 0;
  let mode: 'route' | 'held' | 'free' | 'back' = 'route';
  const off: Move = { x: 0, y: 0, r: 0, h: 0 };
  let vx = 0;
  let vy = 0;
  let vh = 0;
  let freeFor = 0;
  let q: Quat = normalQuat([0.35, 0.5, 0.2, 0.75]);
  let last: { x: number; y: number } | null = null;
  let now = 0;
  let raf = 0;
  let there = false;

  type Tween = { from: Move; to: Move; t: number; ms: number; bounce: number; bend: number; ease: (t: number) => number; done: (ok: boolean) => void };
  let tween: Tween | null = null;

  const between = (table: [number, number][], at: number) => {
    for (let i = 1; i < table.length; i++) {
      const [s1, v1] = table[i];
      const [s0, v0] = table[i - 1];
      if (at <= s1) return lerp(v0, v1, clamp((at - s0) / (s1 - s0 || 1), 0, 1));
    }
    return table[table.length - 1]?.[1] ?? 0;
  };

  const point = (at: number) => {
    const i = clamp(at / STEP, 0, xs.length - 1);
    const a = Math.floor(i);
    const b = Math.min(a + 1, xs.length - 1);
    return { x: lerp(xs[a], xs[b], i - a), y: lerp(ys[a], ys[b], i - a) };
  };

  const goalFor = (scroll: number) => between(stops.map((k) => [k.scroll, k.s]), scroll);

  /** Two or three bounces as the ball crosses the screen, each lower than the last. */
  const hopAt = (at: number) => {
    const cross = hops.find(([a, b]) => at > a && at < b);
    if (!cross) return 0;
    const u = (at - cross[0]) / (cross[1] - cross[0]);
    return Math.abs(Math.sin(u * Math.PI * 3)) * cross[2] * (1 - u * 0.65);
  };

  function build(keepPlace: boolean) {
    const startEl = root.querySelector('[data-roll="start"]');
    const spotEl = root.querySelector('[data-roll="spot"]');
    const sections = [...root.querySelectorAll<HTMLElement>('[data-roll="section"]')];
    if (!startEl || !spotEl || !sections.length) return false;

    const before = xs.length ? current() : null;
    const box = root.getBoundingClientRect();
    const place = (el: Element) => {
      const b = el.getBoundingClientRect();
      return { x: b.left - box.left + b.width / 2, y: b.top - box.top + b.height / 2, top: b.top - box.top, w: b.width };
    };
    width = box.width;
    big = clamp(width * 0.032, 23, 42);

    const start = place(startEl);
    const spot = place(spotEl);
    const style = getComputedStyle(sections[0]);
    const margin = sections[0].getBoundingClientRect().left - box.left + parseFloat(style.paddingLeft);
    const lane = Math.max(margin - big - 28, margin / 2);
    const side = (i: number) => (i % 2 ? lane : width - lane);

    let d = `M${start.x} ${start.y}`;
    const length = () => {
      probe.setAttribute('d', d);
      return probe.getTotalLength();
    };
    const view = window.innerHeight;
    const top = box.top + window.scrollY;
    const reach = (y: number, part: number) => top + y - view * part;
    stops = [{ scroll: Math.max(0, reach(start.y, 0.9)), s: 0 }];
    hops = [];
    sizes = [[0, start.w / 2]];
    // Where it leaves from when it isn't in the margin, and how far down it has got when it is.
    let from: { x: number; y: number } | null = start;
    let down = 0;
    let passed = 0;
    const marks = [...root.querySelectorAll<HTMLElement>('[data-roll="section"], [data-roll="via"]')];

    for (const el of marks) {
      if (el.dataset.roll === 'via') {
        if (!el.offsetParent) continue;
        const via = place(el);
        if (from) {
          const half = (via.y - from.y) / 2;
          d += `C${from.x} ${from.y + half} ${via.x} ${via.y - half} ${via.x} ${via.y}`;
          sizes.push([length() * 0.45, big * 0.9]);
        } else {
          const x = side(passed - 1);
          const turn = Math.max(down + 1, via.y - 260);
          d += `L${x} ${turn}`;
          sizes.push([length(), big]);
          d += `C${x} ${lerp(turn, via.y, 0.75)} ${lerp(x, via.x, 0.35)} ${via.y} ${via.x} ${via.y}`;
        }
        const at = length();
        sizes.push([at, via.w / 2]);
        stops.push({ scroll: reach(via.y, 0.74), s: at }, { scroll: reach(via.y, 0.2), s: at });
        from = via;
        continue;
      }
      const gap = parseFloat(getComputedStyle(el).paddingTop);
      const y = place(el).top + gap / 2;
      if (from) {
        const x = side(passed);
        d += `C${from.x} ${lerp(from.y, y, 0.7)} ${x} ${lerp(from.y, y, 0.3)} ${x} ${y + gap / 2}`;
        const s1 = length();
        sizes.push([lerp(sizes[sizes.length - 1][0], s1, 0.7), big]);
        stops.push({ scroll: reach(y, 0.58), s: s1 });
      } else {
        const [a, b] = [side(passed - 1), side(passed)];
        const bend = gap / 2;
        d += `L${a} ${y - bend}`;
        const cross = length();
        d += `C${a} ${y + bend} ${b} ${y - bend} ${b} ${y + bend}`;
        const to = length();
        // Low enough to stay off the words above.
        hops.push([cross + bend, to - bend, Math.max(5, bend - big - 4)]);
        stops.push({ scroll: reach(y, 0.86), s: cross }, { scroll: reach(y, 0.44), s: to });
      }
      down = y + gap / 2;
      from = null;
      passed++;
    }

    const lastSide = side(sections.length - 1);
    const inward = Math.sign(spot.x - lastSide);
    d += `L${lastSide} ${spot.y - 240}`;
    const curl = length();
    d += `C${lastSide} ${spot.y + 40} ${spot.x - inward * width * 0.2} ${spot.y + 26} ${spot.x} ${spot.y}`;
    total = length();
    sizes.push([curl, big], [total, spot.w / 2]);
    const end = Math.max(0, document.documentElement.scrollHeight - view);
    stops.push({ scroll: reach(spot.y, 1.05), s: curl }, { scroll: Math.min(end - 4, reach(spot.y, 0.84)), s: total });
    for (let i = stops.length - 2; i >= 0; i--) stops[i].scroll = Math.min(stops[i].scroll, stops[i + 1].scroll - 1);

    xs = [];
    ys = [];
    for (let at = 0; at <= total; at += STEP) {
      const p = probe.getPointAtLength(at);
      xs.push(p.x);
      ys.push(p.y);
    }

    // The trail is drawn like a coach draws a run: dashes, in chalk on grass and blue on paper.
    const paper = [place(sections[0]).top, place(spotEl.closest('section')!).top];
    dashes = [];
    for (let at = DASH; at < total - DASH; at += DASH) {
      const a = point(at);
      const b = point(at + DASH * 0.48);
      const dash = document.createElementNS(SVG, 'line');
      dash.setAttribute('x1', a.x.toFixed(1));
      dash.setAttribute('y1', a.y.toFixed(1));
      dash.setAttribute('x2', b.x.toFixed(1));
      dash.setAttribute('y2', b.y.toFixed(1));
      dash.setAttribute('stroke', a.y > paper[0] && a.y < paper[1] ? '#9FB0CF' : '#FFFFFF');
      dash.style.visibility = 'hidden';
      dashes.push(dash);
    }
    trail.replaceChildren(...dashes);
    shown = 0;

    half = Math.ceil(Math.max(big, spot.w / 2, start.w / 2) + 4);
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(half * 2 * density);
    canvas.style.width = canvas.style.height = `${half * 2}px`;
    ctx.setTransform(density, 0, 0, density, canvas.width / 2, canvas.height / 2);

    s = goalFor(window.scrollY);
    speed = 0;
    last = null;
    if (before && keepPlace && mode !== 'held') {
      const p = point(s);
      off.x = before.x - p.x;
      off.y = before.y - p.y;
      off.r = before.r - between(sizes, s);
      if (!tween) mode = 'back';
      last = { x: before.x, y: before.y };
    } else if (before) {
      settle();
    }
    return true;
  }

  function settle() {
    tween?.done(false);
    tween = null;
    off.x = off.y = off.r = off.h = vx = vy = vh = 0;
    mode = 'route';
  }

  const current = () => {
    const p = point(s);
    return { x: p.x + off.x, y: p.y + off.y, r: Math.max(4, between(sizes, s) + off.r), h: Math.max(0, off.h) + hopAt(s) };
  };

  function arrive(yes: boolean) {
    if (yes === there) return;
    there = yes;
    grip.style.touchAction = yes ? 'none' : 'pan-y';
    if (!yes) {
      if (tween) {
        tween.done(false);
        tween = null;
        mode = 'back';
      } else if (mode === 'route' && (off.x || off.y || off.r)) mode = 'back';
    }
    controls.onArrive?.(yes);
  }

  function step(dt: number) {
    // Along the route
    const target = goalFor(window.scrollY);
    speed += ((target - s) * 55 - speed * 14.5) * dt;
    s = clamp(s + speed * dt, 0, total);
    if (Math.abs(target - s) < 0.4 && Math.abs(speed) < 4) {
      s = target;
      speed = 0;
    }
    arrive(target >= total - 1 && s > total - 3);

    // Off the route
    if (tween) {
      const w = tween;
      w.t = Math.min(1, w.t + (dt * 1000) / w.ms);
      const e = w.ease(w.t);
      off.x = lerp(w.from.x, w.to.x, e) + Math.sin(w.t * Math.PI) * w.bend;
      off.y = lerp(w.from.y, w.to.y, e);
      off.r = lerp(w.from.r, w.to.r, e);
      off.h = lerp(w.from.h, w.to.h, e) + Math.abs(Math.sin(w.t * Math.PI * 2.5)) * w.bounce * (1 - w.t);
      if (w.t === 1) {
        tween = null;
        w.done(true);
      }
    } else if (mode === 'free') {
      freeFor += dt;
      const drag = Math.exp(-1.15 * dt);
      vx *= drag;
      vy *= drag;
      off.x += vx * dt;
      off.y += vy * dt;
      const at = current();
      const box = root.getBoundingClientRect();
      const [low, high] = [Math.max(76, box.top) - box.top + at.r, Math.min(window.innerHeight, box.bottom) - box.top - at.r];
      if ((at.x < at.r && vx < 0) || (at.x > width - at.r && vx > 0)) {
        off.x += clamp(at.x, at.r, width - at.r) - at.x;
        vx *= -0.78;
      }
      if ((at.y < low && vy < 0) || (at.y > high && vy > 0)) {
        off.y += clamp(at.y, low, high) - at.y;
        vy *= -0.78;
      }
      if (freeFor > 2.6 || Math.hypot(vx, vy) < 70) mode = 'back';
    } else if (mode === 'back') {
      const pull = (v: number, o: number) => v + (-o * 20 - v * 8.6) * dt;
      vx = pull(vx, off.x);
      vy = pull(vy, off.y);
      off.x += vx * dt;
      off.y += vy * dt;
      off.r *= Math.exp(-6 * dt);
      if (Math.hypot(off.x, off.y) < 0.6 && Math.hypot(vx, vy) < 6 && Math.abs(off.r) < 0.2) {
        off.x = off.y = off.r = vx = vy = 0;
        mode = 'route';
      }
    }
    if (!tween && (off.h > 0 || vh !== 0)) {
      vh -= 2600 * dt;
      off.h += vh * dt;
      if (off.h <= 0) {
        off.h = 0;
        vh = vh < -170 ? -vh * 0.56 : 0;
      }
    }
  }

  function paint() {
    const at = current();
    const y = at.y - at.h;
    if (last) q = roll(q, at.x - last.x, at.y - last.y, at.r);
    last = { x: at.x, y: at.y };

    ctx.clearRect(-half, -half, half * 2, half * 2);
    drawBall(ctx, at.r, q);
    canvas.style.transform = `translate3d(${at.x - half}px, ${y - half}px, 0)`;
    grip.style.transform = `translate3d(${at.x}px, ${y}px, 0) translate(-50%, -50%)`;
    const hold = Math.max(at.r * 2 + 8, 44);
    grip.style.width = grip.style.height = `${hold}px`;
    const lift = clamp(1 - at.h / 260, 0.25, 1);
    shadow.style.transform = `translate3d(${at.x}px, ${at.y + at.r * 0.92}px, 0) translate(-50%, -50%) scale(${(at.r / 50) * (0.7 + lift * 0.3)})`;
    shadow.style.opacity = String(lift);
    layer.style.zIndex = !there && (mode === 'held' || mode === 'free') ? '30' : '10';

    const count = clamp(Math.floor((s - at.r) / DASH), 0, dashes.length);
    for (; shown < count; shown++) dashes[shown].style.visibility = 'visible';
    for (; shown > count; shown--) dashes[shown - 1].style.visibility = 'hidden';

    return speed !== 0 || s !== goalFor(window.scrollY) || mode !== 'route' || !!tween || off.h > 0 || vh !== 0;
  }

  function frame(time: number) {
    raf = 0;
    const dt = clamp((time - now) / 1000, 0.001, 0.034);
    now = time;
    step(dt);
    if (paint()) raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (raf || !xs.length) return;
    now = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function play(to: Move, ms: number, bounce: number, bend: number, ease: (t: number) => number) {
    tween?.done(false);
    vx = vy = vh = 0;
    mode = 'route';
    return new Promise<boolean>((done) => {
      tween = { from: { ...off }, to, t: 0, ms, bounce, bend, ease, done };
      wake();
    });
  }

  const controls: BallControls = {
    move(to, ms, { bounce = 0, bend = 0, ease = easeOut } = {}) {
      const p = point(s);
      return play({ x: to.x - p.x, y: to.y - p.y, r: to.r - between(sizes, s), h: to.h }, ms, bounce, bend, ease);
    },
    returnToSpot: (ms) => play({ x: 0, y: 0, r: 0, h: 0 }, ms, 60, 0, easeOut),
    refresh() {
      if (build(true)) wake();
    },
    onFlick: null,
    onArrive: null,
  };

  // Grab it, throw it, or just tap it
  let trace: { x: number; y: number; t: number }[] = [];
  let grabbed = { x: 0, y: 0 };
  const down = (e: PointerEvent) => {
    if (e.button || tween) return;
    grip.setPointerCapture(e.pointerId);
    mode = 'held';
    vx = vy = vh = off.h = 0;
    grabbed = { x: e.clientX - off.x, y: e.clientY - off.y };
    trace = [{ x: e.clientX, y: e.clientY, t: e.timeStamp }];
    wake();
  };
  const drag = (e: PointerEvent) => {
    if (mode !== 'held') return;
    off.x = e.clientX - grabbed.x;
    off.y = e.clientY - grabbed.y;
    trace.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (trace.length > 12) trace.shift();
  };
  const release = (e: PointerEvent) => {
    if (mode !== 'held') return;
    const recent = trace.filter((p) => e.timeStamp - p.t < 90);
    const first = recent[0] ?? { x: e.clientX, y: e.clientY, t: e.timeStamp };
    const time = Math.max(12, e.timeStamp - first.t) / 1000;
    vx = clamp((e.clientX - first.x) / time, -3200, 3200);
    vy = clamp((e.clientY - first.y) / time, -3200, 3200);
    freeFor = 0;
    if (e.type !== 'pointercancel' && Math.hypot(off.x, off.y) < 5 && Math.hypot(vx, vy) < 80) {
      // A tap kicks it away from the finger.
      const box = grip.getBoundingClientRect();
      const dx = box.left + box.width / 2 - e.clientX;
      const dy = box.top + box.height / 2 - e.clientY;
      const l = Math.hypot(dx, dy) || 1;
      vx = (l > 3 ? dx / l : Math.random() - 0.5) * 1100;
      vy = l > 3 ? (dy / l) * 1100 : -1100;
      vh = 620;
    }
    mode = 'free';
    if (there) {
      mode = 'back';
      if (vy < -350 && controls.onFlick) {
        const [fx, fy] = [vx, vy];
        vx = vy = vh = 0;
        controls.onFlick(fx, fy);
      }
    }
    wake();
  };

  grip.addEventListener('pointerdown', down);
  grip.addEventListener('pointermove', drag);
  grip.addEventListener('pointerup', release);
  grip.addEventListener('pointercancel', release);
  window.addEventListener('scroll', wake, { passive: true });

  // Questions opening, images loading and rotation all move the route.
  let size = '';
  const resized = () => {
    const key = `${root.clientWidth}x${root.clientHeight}x${window.innerHeight > 500}`;
    if (key === size) return;
    const sameWidth = size.startsWith(`${root.clientWidth}x`);
    size = key;
    if (build(sameWidth)) wake();
  };
  const observer = new ResizeObserver(resized);
  observer.observe(root);
  resized();

  // Kick-off: it drops in after the lineup.
  if (window.scrollY < 40) {
    off.h = 520;
    canvas.style.opacity = shadow.style.opacity = '0';
  }
  const kickoff = window.setTimeout(() => {
    canvas.style.opacity = '';
    wake();
  }, 900);
  if (window.scrollY < 40) {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  return {
    controls,
    stop() {
      clearTimeout(kickoff);
      cancelAnimationFrame(raf);
      raf = 1; // nothing wakes it again
      tween?.done(false);
      observer.disconnect();
      window.removeEventListener('scroll', wake);
      grip.removeEventListener('pointerdown', down);
      grip.removeEventListener('pointermove', drag);
      grip.removeEventListener('pointerup', release);
      grip.removeEventListener('pointercancel', release);
    },
  };
}

function normalQuat(v: Quat): Quat {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l, v[3] / l];
}

export default function BallField({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGSVGElement>(null);
  const [controls, setControls] = useState<BallControls | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ball = startBall({
      root: root.current!,
      layer: layer.current!,
      canvas: canvas.current!,
      shadow: shadow.current!,
      grip: grip.current!,
      trail: trail.current!,
    });
    setControls(ball.controls);
    return () => {
      ball.stop();
      setControls(null);
    };
  }, []);

  const field = useMemo(() => ({ controls, live: controls !== null }), [controls]);

  return (
    <BallContext.Provider value={field}>
      <div ref={root} className="relative isolate">
        {children}
        <div ref={layer} className={`pointer-events-none absolute inset-0 z-10 overflow-clip ${controls ? '' : 'invisible'}`} aria-hidden="true">
          <svg ref={trail} className="absolute inset-0 h-full w-full" strokeWidth="3.5" strokeLinecap="round" />
          <div
            ref={shadow}
            className="absolute left-0 top-0 h-[34px] w-[110px]"
            style={{ background: 'radial-gradient(closest-side, rgb(11 22 54 / .42), rgb(11 22 54 / .16) 60%, transparent)' }}
          />
          <canvas ref={canvas} className="absolute left-0 top-0" />
          <div ref={grip} className="pointer-events-auto absolute left-0 top-0 cursor-grab rounded-full active:cursor-grabbing" style={{ touchAction: 'pan-y' }} />
        </div>
      </div>
    </BallContext.Provider>
  );
}
