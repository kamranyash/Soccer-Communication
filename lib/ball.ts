const INK = '#0B1636';

/** A real soccer ball: 12 pentagons and 20 hexagons on a sphere, drawn on a canvas at any angle. */
type Vec = [number, number, number];
export type Quat = [number, number, number, number]; // x, y, z, w

const unit = ([x, y, z]: Vec): Vec => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
};
const mix = (a: Vec, b: Vec, t: number): Vec => unit([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);

/** Pentagon centers: one in front, five around it, five more, one behind. The first five start straight down. */
const CENTERS: Vec[] = (() => {
  const ring = (z: number, turn: number) =>
    Array.from({ length: 5 }, (_, k): Vec => {
      const a = ((90 + turn + 72 * k) * Math.PI) / 180;
      const r = Math.sqrt(1 - z * z);
      return [r * Math.cos(a), r * Math.sin(a), z];
    });
  const z = 1 / Math.sqrt(5);
  return [[0, 0, 1], ...ring(z, 0), ...ring(-z, 36), [0, 0, -1]];
})();

const touching = (a: Vec, b: Vec) => a !== b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.1;

/** Points a third of the way to a neighbor's center, which is where panels meet. */
const arc = (from: Vec, to: Vec, steps: number) => Array.from({ length: steps }, (_, i) => mix(from, to, i / steps));

const PATCHES = CENTERS.map((c) => {
  const around = CENTERS.filter((n) => touching(c, n));
  const ordered = [around[0]];
  while (ordered.length < 5) {
    ordered.push(around.find((n) => !ordered.includes(n) && touching(n, ordered[ordered.length - 1]))!);
  }
  const corners = ordered.map((n) => third(c, n, 1));
  return corners.flatMap((p, i) => arc(p, corners[(i + 1) % 5], 4));
});

const SEAMS = CENTERS.flatMap((a, i) =>
  CENTERS.slice(i + 1)
    .filter((b) => touching(a, b))
    .map((b) => {
      const to = third(a, b, 2);
      return [...arc(third(a, b, 1), to, 5), to];
    })
);

function third(a: Vec, b: Vec, n: number): Vec {
  return unit([a[0] + ((b[0] - a[0]) * n) / 3, a[1] + ((b[1] - a[1]) * n) / 3, a[2] + ((b[2] - a[2]) * n) / 3]);
}

const normal = (q: Quat): Quat => {
  const l = Math.hypot(...q);
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};

/** Turns the ball the way it turns when it rolls `dx, dy` across the page. */
export function roll(q: Quat, dx: number, dy: number, radius: number): Quat {
  const distance = Math.hypot(dx, dy);
  if (distance < 0.01) return q;
  // Past about a radian a frame the panels strobe instead of spinning.
  const half = Math.min(distance / radius, 0.95) / 2;
  const s = Math.sin(half) / distance;
  const [ax, ay, aw] = [-dy * s, dx * s, Math.cos(half)];
  const [x, y, z, w] = q;
  return normal([aw * x + ax * w + ay * z, aw * y - ax * z + ay * w, aw * z + ax * y - ay * x, aw * w - ax * x - ay * y]);
}

const TAU = Math.PI * 2;

/** Draws the ball centered on the canvas origin. */
export function drawBall(ctx: CanvasRenderingContext2D, r: number, q: Quat) {
  const [x, y, z, w] = q;
  const m = [
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
  ];
  const turn = (v: Vec): Vec => [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
  const disc = (fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
  };

  disc('#F7F7F3');
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.clip();
  ctx.fillStyle = ctx.strokeStyle = INK;
  ctx.lineCap = ctx.lineJoin = 'round';

  ctx.lineWidth = r * 0.05;
  for (const seam of SEAMS) {
    ctx.beginPath();
    let drawing = false;
    for (const point of seam) {
      const [px, py, pz] = turn(point);
      if (pz < 0) drawing = false;
      else if (drawing) ctx.lineTo(px * r, py * r);
      else {
        ctx.moveTo(px * r, py * r);
        drawing = true;
      }
    }
    ctx.stroke();
  }

  const rim = 1.05;
  for (const patch of PATCHES) {
    const points = patch.map(turn);
    if (points.every((p) => p[2] < 0)) continue;
    ctx.beginPath();
    for (const [px, py, pz] of points) {
      const l = Math.hypot(px, py);
      // Corners that are out of sight sit on the edge of the ball.
      const k = pz < 0 || l > rim ? rim / l : 1;
      ctx.lineTo(px * k * r, py * k * r);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Light from the upper left
  const light = ctx.createRadialGradient(-0.38 * r, -0.48 * r, 0, -0.1 * r, -0.12 * r, 1.14 * r);
  light.addColorStop(0, 'rgb(255 255 255 / 0.5)');
  light.addColorStop(0.35, 'rgb(255 255 255 / 0)');
  light.addColorStop(0.5, 'rgb(12 18 24 / 0)');
  light.addColorStop(0.8, 'rgb(12 18 24 / 0.3)');
  light.addColorStop(1, 'rgb(12 18 24 / 0.72)');
  disc(light);
  ctx.restore();
}
