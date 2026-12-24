/**
 * A full pitch (68m by 105m) seen from behind the near goal.
 * Input is percent across and percent down the pitch; output is percent of the box it's drawn in.
 */
const DEPTH = 1.05;
const NEAR_WIDTH = 1.14;
const FAR = 1 / (1 + DEPTH);

export function project(x: number, y: number) {
  const scale = 1 / (1 + DEPTH * (1 - y / 100));
  return {
    left: 50 + (x - 50) * NEAR_WIDTH * scale,
    top: ((scale - FAR) / (1 - FAR)) * 100,
    /** 1 at the near goal line, about half that at the far one. */
    scale,
  };
}

const at = (x: number, y: number) => {
  const p = project(x, y);
  return `${(p.left * 10).toFixed(1)} ${(p.top * 10).toFixed(1)}`;
};

const line = (points: [number, number][], close = false) => `M${points.map(([x, y]) => at(x, y)).join('L')}${close ? 'Z' : ''}`;

const arc = (cx: number, cy: number, from: number, to: number, r = 9.15) =>
  line(
    Array.from({ length: 41 }, (_, i) => {
      const a = ((from + ((to - from) * i) / 40) * Math.PI) / 180;
      return [cx + (Math.cos(a) * r * 100) / 68, cy + (Math.sin(a) * r * 100) / 105] as [number, number];
    })
  );

const box = (halfWidth: number, depth: number, near: boolean) => {
  const [goal, front] = near ? [100, 100 - depth] : [0, depth];
  return line([[50 - halfWidth, goal], [50 - halfWidth, front], [50 + halfWidth, front], [50 + halfWidth, goal]]);
};

/** All the markings, in a 1000 by 1000 box. */
export const PITCH_LINES = [
  line([[0, 0], [100, 0], [100, 100], [0, 100]], true),
  line([[0, 50], [100, 50]]),
  arc(50, 50, 0, 360),
  box(29.6, 15.7, false),
  box(13.5, 5.2, false),
  box(29.6, 15.7, true),
  box(13.5, 5.2, true),
  arc(50, 10.5, 37, 143),
  arc(50, 89.5, 217, 323),
].join('');

/** Mown stripes, running well past the touchlines. */
export const PITCH_STRIPES = Array.from({ length: 7 }, (_, i) => {
  const top = (i * 2 * 100) / 14;
  return line([[-120, top], [220, top], [220, top + 100 / 14], [-120, top + 100 / 14]], true);
}).join('');
