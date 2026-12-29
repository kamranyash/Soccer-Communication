/**
 * A path across the page, made of straight runs and curves, that knows its length as it grows.
 * The browser can measure an SVG path too, but asking it for a couple of thousand points froze phones for over a second.
 */
export class Route {
  private xs: number[];
  private ys: number[];
  /** How far along the path each point is. */
  private at = [0];

  constructor(x: number, y: number) {
    this.xs = [x];
    this.ys = [y];
  }

  get length() {
    return this.at[this.at.length - 1];
  }

  lineTo(x: number, y: number) {
    const i = this.at.length - 1;
    this.at.push(this.at[i] + Math.hypot(x - this.xs[i], y - this.ys[i]));
    this.xs.push(x);
    this.ys.push(y);
  }

  /** A cubic curve, like `C` in SVG. */
  curveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
    const x0 = this.xs[this.xs.length - 1];
    const y0 = this.ys[this.ys.length - 1];
    const reach = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2);
    const pieces = Math.max(16, Math.ceil(reach / 5));
    for (let i = 1; i <= pieces; i++) {
      const t = i / pieces;
      const u = 1 - t;
      const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      this.lineTo(a * x0 + b * x1 + c * x2 + d * x, a * y0 + b * y1 + c * y2 + d * y);
    }
  }

  /** Points along the whole path, `step` pixels apart. */
  every(step: number) {
    const xs: number[] = [];
    const ys: number[] = [];
    let i = 0;
    for (let at = 0; at <= this.length; at += step) {
      while (i < this.at.length - 2 && this.at[i + 1] < at) i++;
      const t = (at - this.at[i]) / (this.at[i + 1] - this.at[i] || 1);
      xs.push(this.xs[i] + (this.xs[i + 1] - this.xs[i]) * t);
      ys.push(this.ys[i] + (this.ys[i + 1] - this.ys[i]) * t);
    }
    return { xs, ys };
  }
}
