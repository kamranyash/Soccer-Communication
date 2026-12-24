/**
 * Draws the site's artwork into public/scenes: one landscape per region at four
 * times of day, plus the wide evening skyline used behind page headers.
 *
 *   node scripts/draw-scenes.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../public/scenes/', import.meta.url));
mkdirSync(OUT, { recursive: true });

const n = (v) => +v.toFixed(1);

/** Small seeded generator, so redrawing gives the same picture. */
const rng = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const TIMES = {
  morning: {
    sky: ['#6DB6F0', '#BFE3FB', '#FFE7C7'], sun: '#FFF4CF', sunAt: 0.3, haze: '#FFFFFF',
    far: '#A9C6E4', mid: '#7BA6CF', near: '#3F7F93', dark: '#1F5566', leaf: '#1D6A4A',
    sea: '#74BFE3', seaLow: '#3F93C4', glint: '#FFFFFF', snow: '#FFFFFF', build: '#6C93BC', window: '#DDF0FF', light: 0,
  },
  day: {
    sky: ['#2F8CE6', '#86C5F7', '#DDF2FF'], sun: '#FFFFFF', sunAt: 0.12, haze: '#FFFFFF',
    far: '#9CC2E6', mid: '#5E95C9', near: '#2F7C70', dark: '#17564F', leaf: '#125F3E',
    sea: '#3BA5DB', seaLow: '#1A78B8', glint: '#E9F8FF', snow: '#FFFFFF', build: '#5C86B6', window: '#D4EBFF', light: 0,
  },
  dusk: {
    sky: ['#24479C', '#E58A78', '#FFC88A'], sun: '#FFE9B0', sunAt: 0.62, haze: '#FFD3A1',
    far: '#B0718A', mid: '#6B4F86', near: '#2E3570', dark: '#151F4C', leaf: '#1C2A5C',
    sea: '#F09A78', seaLow: '#7A5589', glint: '#FFE6B5', snow: '#FFD9C2', build: '#3D3A74', window: '#FFD98A', light: 0.55,
  },
  night: {
    sky: ['#091331', '#1A3474', '#3F5FA6'], sun: '#EAF1FF', sunAt: 0.2, haze: '#5B7CC4',
    far: '#2A4484', mid: '#1D3268', near: '#13234E', dark: '#0A1535', leaf: '#0F1E47',
    sea: '#25428A', seaLow: '#132657', glint: '#B9CCF5', snow: '#8FA9DE', build: '#152750', window: '#FFD77E', light: 1,
  },
};

/** A mountain or hill line filled down to the bottom of the picture. */
function ridge({ seed, w, h, base, amp, step = 40, rough = 0.35, peaks = [] }) {
  const r = rng(seed);
  const pts = [];
  for (let x = -step; x <= w + step; x += step) {
    let y = base + (r() - 0.5) * amp * rough;
    // Peaks sit side by side rather than stacking, so two close ones leave a saddle.
    y -= Math.max(0, ...peaks.map(([px, height, width]) => height * Math.max(0, 1 - Math.abs(x - px) / width) ** 1.25));
    pts.push([x, y]);
  }
  return `M${-step} ${h + 5}` + pts.map(([x, y]) => `L${n(x)} ${n(y)}`).join('') + `L${w + step} ${h + 5}Z`;
}

const hills = (w, h, points) => {
  let d = `M-10 ${h + 5}V${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i], [x2, y2] = points[i + 1], m = (x1 + x2) / 2;
    d += `C${n(m)} ${n(y1)} ${n(m)} ${n(y2)} ${n(x2)} ${n(y2)}`;
  }
  return `${d}V${h + 5}Z`;
};

/** Mexican fan palm: a tall thin trunk, a round crown and a short skirt. */
function palm(x, base, height, crown, fill, lean = 0, seed = 7) {
  const r = rng(seed + Math.round(x));
  const tx = x + lean, ty = base - height, t = Math.max(1.1, crown * 0.075);
  let d = `M${n(x - t)} ${base}Q${n(x + lean * 0.2 - t * 0.6)} ${n(base - height * 0.55)} ${n(tx - t * 0.55)} ${n(ty)}H${n(tx + t * 0.55)}Q${n(x + lean * 0.2 + t * 0.9)} ${n(base - height * 0.55)} ${n(x + t)} ${base}Z`;
  const fronds = 13;
  for (let i = 0; i < fronds; i++) {
    const a = Math.PI * (1.18 - (1.36 * i) / (fronds - 1)) + (r() - 0.5) * 0.12;
    const len = crown * (0.86 + r() * 0.24);
    const droop = crown * (0.2 + 0.34 * Math.abs(Math.cos(a)));
    const ex = tx + Math.cos(a) * len, ey = ty - Math.sin(a) * len * 0.82 + droop;
    const mx = tx + Math.cos(a) * len * 0.55, my = ty - Math.sin(a) * len * 0.82 * 0.72 - crown * 0.1;
    const nx = -Math.sin(a) * crown * 0.1, ny = -Math.cos(a) * crown * 0.1;
    d += `M${n(tx)} ${n(ty)}Q${n(mx + nx)} ${n(my + ny)} ${n(ex)} ${n(ey)}Q${n(mx - nx)} ${n(my - ny + crown * 0.1)} ${n(tx)} ${n(ty)}Z`;
  }
  d += `M${n(tx - crown * 0.16)} ${n(ty)}Q${n(tx - crown * 0.2)} ${n(ty + crown * 0.3)} ${n(tx - crown * 0.05)} ${n(ty + crown * 0.42)}H${n(tx + crown * 0.05)}Q${n(tx + crown * 0.2)} ${n(ty + crown * 0.3)} ${n(tx + crown * 0.16)} ${n(ty)}Z`;
  return `<path d="${d}" fill="${fill}"/>`;
}

/** Thin marine-layer streaks: flat underneath, lightly broken on top. */
const clouds = (list, fill, opacity) =>
  list.map(([x, y, w]) => [[0, 0, 1, 1], [0.24, -0.035, 0.52, 0.85], [-0.16, 0.04, 0.5, 0.6]].map(([dx, dy, k, o]) => {
    const cx = x + dx * w, cy = y + dy * w, cw = w * k, t = w * 0.022;
    return `<path d="M${n(cx)} ${n(cy)}Q${n(cx + cw * 0.3)} ${n(cy - t * 1.7)} ${n(cx + cw * 0.55)} ${n(cy - t)}T${n(cx + cw)} ${n(cy)}Q${n(cx + cw * 0.5)} ${n(cy + t * 0.8)} ${n(cx)} ${n(cy)}Z" fill="${fill}" opacity="${n(opacity * o * 10) / 10}"/>`;
  }).join('')).join('');

const water = (c, y, w, h, sunX) => {
  const r = rng(91);
  let s = `<rect x="-5" y="${y}" width="${w + 10}" height="${h - y + 5}" fill="url(#sea)"/>`;
  for (let i = 0; i < 16; i++) {
    const row = y + 3 + i * ((h - y) / 16), len = 5 + i * 1.7 * r() + 5;
    s += `<rect x="${n(sunX - len / 2 + (r() - 0.5) * (8 + i * 2.2))}" y="${n(row)}" width="${n(len)}" height="1.5" rx=".75" fill="${c.glint}" opacity="${n(0.85 - i * 0.035)}"/>`;
  }
  return s;
};

const sails = (list, c) =>
  list.map(([x, y, s]) => `<path d="M${x} ${y - s}V${y}H${n(x - s * 0.52)}Z" fill="${c.snow}"/><path d="M${n(x + s * 0.08)} ${n(y - s * 0.86)}V${y}H${n(x + s * 0.42)}Z" fill="${c.snow}" opacity=".75"/><path d="M${n(x - s * 0.55)} ${n(y + s * 0.06)}H${n(x + s * 0.5)}l${n(-s * 0.14)} ${n(s * 0.15)}H${n(x - s * 0.4)}Z" fill="${c.dark}"/>`).join('');

const REGIONS = {
  'los-angeles': (c, w, h) => {
    const r = rng(23);
    const towers = [
      [96, 15, 40], [113, 12, 56], [127, 17, 48], [146, 13, 72], [161, 16, 60], [205, 14, 66],
      [221, 18, 52], [241, 12, 78], [255, 17, 57], [274, 14, 44], [290, 18, 34], [80, 14, 28], [310, 14, 24],
    ];
    let s = `<path d="${ridge({ seed: 5, w, h, base: 142, amp: 34, step: 16, peaks: [[70, 44, 150], [210, 62, 170], [345, 46, 130]] })}" fill="${c.far}"/>`;
    s += `<path d="${ridge({ seed: 15, w, h, base: 160, amp: 18, step: 20, peaks: [[30, 26, 120], [390, 34, 150]] })}" fill="${c.mid}"/>`;
    for (const [x, tw, th] of towers) s += `<rect x="${x}" y="${182 - th}" width="${tw}" height="${th + 20}" fill="${c.build}"/>`;
    // A stepped round crown and a sail-topped tower with a spire, the two tallest downtown.
    s += `<path d="M178 200V100h3v-7h3v-6h14v6h3v7h3V200Z" fill="${c.build}"/>`;
    s += `<path d="M229 200V102q9 -14 15 -16V200Z" fill="${c.build}"/><rect x="242.6" y="68" width="1.6" height="20" fill="${c.build}"/>`;
    for (const [x, tw, th] of [...towers, [179, 22, 86], [230, 13, 76]]) {
      for (let y = 188 - th; y < 176; y += 5) for (let k = x + 2.5; k < x + tw - 2; k += 4) {
        if (r() < 0.2 + c.light * 0.4) s += `<rect x="${n(k)}" y="${y}" width="1.7" height="2.2" fill="${c.window}" opacity="${n(0.35 + r() * 0.6)}"/>`;
      }
    }
    s += `<path d="${hills(w, h, [[-10, 178], [70, 172], [150, 182], [250, 176], [330, 183], [410, 172]])}" fill="${c.near}"/>`;
    s += palm(36, 206, 96, 21, c.dark, 5) + palm(60, 206, 70, 18, c.dark, -3) + palm(340, 206, 84, 20, c.dark, -4) + palm(366, 206, 112, 23, c.dark, 5) + palm(388, 206, 66, 17, c.dark, 2);
    return s + `<path d="${hills(w, h, [[-10, 194], [90, 190], [210, 196], [320, 190], [410, 193]])}" fill="${c.dark}"/>`;
  },

  'orange-county': (c, w, h) => {
    let s = water(c, 134, w, h, 400 * c.sunAt);
    s += `<path d="M-5 135q30 -9 62 -6t58 6Z" fill="${c.mid}" opacity=".75"/>`;
    // The pier, with the diner at its end.
    s += `<path d="M150 141H410v5H150Z" fill="${c.dark}"/>`;
    for (let i = 0; i < 17; i++) {
      const x = 156 + i * 15.6 + i * i * 0.05;
      s += `<path d="M${n(x)} 145h2.6l${n(0.5 + i * 0.05)} ${n(19 + i * 1.5)}h${n(-3.2 - i * 0.08)}Z" fill="${c.dark}"/>`;
    }
    s += `<path d="M156 141v-13h34v13Z" fill="${c.near}"/><path d="M151 128l9 -10h26l9 10Z" fill="#E4573D"/><rect x="170" y="110" width="6" height="9" fill="${c.near}"/>`;
    for (let i = 0; i < 5; i++) s += `<rect x="${159 + i * 6}" y="131.5" width="3.6" height="5" fill="${c.window}"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${214 + i * 44} 141v-15" stroke="${c.dark}" stroke-width="1.3"/><circle cx="${214 + i * 44}" cy="125" r="2.1" fill="${c.window}"/>`;
    s += `<path d="${hills(w, h, [[-10, 178], [60, 176], [150, 190], [260, 199], [410, 201]])}" fill="${c.near}"/>`;
    s += palm(26, 206, 118, 25, c.dark, 6) + palm(58, 206, 88, 21, c.dark, -4) + palm(92, 206, 62, 17, c.dark, 4);
    return s + `<path d="${hills(w, h, [[-10, 190], [90, 188], [190, 199], [410, 206]])}" fill="${c.dark}"/>`;
  },

  'inland-empire': (c, w, h) => {
    const peak = (x, top, half, fill) => {
      const r = rng(x + 3);
      const left = [], right = [];
      for (let i = 1; i <= 5; i++) {
        const t = i / 5;
        left.unshift([x - half * t + (r() - 0.5) * 8, top + (170 - top) * t ** 0.9 + (r() - 0.5) * 6]);
        right.push([x + half * t + (r() - 0.5) * 8, top + (170 - top) * t ** 0.9 + (r() - 0.5) * 6]);
      }
      const line = [...left, [x, top], ...right];
      const snow = top + (170 - top) * 0.36, sw = half * 0.33;
      return `<path d="M${line.map(([a, b]) => `${n(a)} ${n(b)}`).join('L')}V206H${n(x - half)}Z" fill="${fill}"/>` +
        `<path d="M${x} ${top}L${n(x + sw)} ${n(snow - 2)}l${n(-sw * 0.3)} 5l${n(-sw * 0.28)} -7l${n(-sw * 0.34)} 11l${n(-sw * 0.36)} -9l${n(-sw * 0.38)} 6L${n(x - sw)} ${n(snow - 4)}Z" fill="${c.snow}"/>`;
    };
    let s = peak(70, 84, 120, c.far) + peak(344, 76, 130, c.far) + peak(210, 50, 150, c.mid) + peak(140, 92, 90, c.mid) + peak(286, 96, 90, c.mid);
    s += `<path d="${hills(w, h, [[-10, 158], [80, 150], [170, 162], [270, 152], [410, 160]])}" fill="${c.near}"/>`;
    // Citrus rows, which is how the region got its first money.
    for (const [y, size, gap, shift] of [[172, 6.5, 17, 4], [184, 9, 24, -6], [201, 13, 34, 8]]) {
      s += `<rect x="-5" y="${n(y + size * 0.35)}" width="${w + 10}" height="${n(size * 1.1)}" fill="${c.dark}" opacity=".35"/>`;
      for (let x = shift - gap; x < w + gap; x += gap) {
        s += `<ellipse cx="${n(x)}" cy="${y}" rx="${size}" ry="${n(size * 0.86)}" fill="${c.leaf}"/>`;
        for (const [ox, oy] of [[-0.45, -0.1], [0.1, 0.25], [0.45, -0.25], [-0.05, -0.45]]) {
          s += `<circle cx="${n(x + ox * size)}" cy="${n(y + oy * size)}" r="${n(size * 0.17)}" fill="#FF9A3C"/>`;
        }
      }
    }
    return s;
  },

  'san-diego': (c, w, h) => {
    let s = `<path d="${ridge({ seed: 44, w, h, base: 138, amp: 12, step: 18, peaks: [[330, 26, 120], [250, 14, 90]] })}" fill="${c.far}"/>`;
    s += water(c, 142, w, h, 400 * c.sunAt);
    // The Coronado bridge: a long climbing curve on tall arched columns.
    const curve = (t) => {
      const u = 1 - t;
      return [u ** 3 * -12 + 3 * u * u * t * 110 + 3 * u * t * t * 250 + t ** 3 * 412, u ** 3 * 150 + 3 * u * u * t * 66 + 3 * u * t * t * 62 + t ** 3 * 132];
    };
    for (let i = 1; i < 17; i++) {
      const [x, y] = curve(i / 17), bottom = 150 + 16 * Math.sin((i / 17) * Math.PI);
      s += `<path d="M${n(x - 3.6)} ${n(y)}h7.2l.9 ${n(bottom - y)}h-2.6V${n(y + 9)}q-1.9 -5 -3.8 0V${n(bottom)}h-2.6Z" fill="${c.build}"/>`;
    }
    const top = Array.from({ length: 41 }, (_, i) => curve(i / 40));
    s += `<path d="M${top.map(([x, y]) => `${n(x)} ${n(y - 3)}`).join('L')}L${[...top].reverse().map(([x, y]) => `${n(x)} ${n(y + 2.6)}`).join('L')}Z" fill="${c.dark}"/>`;
    if (c.light) for (let i = 2; i < 40; i += 3) s += `<circle cx="${n(top[i][0])}" cy="${n(top[i][1] - 5.4)}" r="1.5" fill="${c.window}"/>`;
    s += sails([[108, 178, 30], [172, 166, 17], [292, 184, 38], [348, 168, 18]], c);
    return s + palm(20, 210, 82, 20, c.dark, 4) + palm(388, 210, 98, 22, c.dark, -4) + `<path d="${hills(w, h, [[-10, 191], [40, 193], [100, 206], [300, 206], [370, 196], [410, 190]])}" fill="${c.dark}"/>`;
  },

  'ventura-central-coast': (c, w, h) => {
    let s = `<path d="M150 131q12 -15 34 -14q16 -11 34 -2q26 -4 40 16Z" fill="${c.far}"/><path d="M286 131q14 -9 30 -8q22 -7 44 8Z" fill="${c.far}" opacity=".8"/>`;
    s += water(c, 130, w, h, 400 * c.sunAt);
    s += `<path d="M-10 206V96q40 -14 74 2t66 22q24 6 36 24t44 28t60 34Z" fill="${c.mid}"/>`;
    s += `<path d="M-10 206V122q36 -8 70 6t58 26t62 28t84 24Z" fill="${c.near}"/>`;
    // The 101, following the shore.
    s += `<path d="M-10 160Q70 152 122 172T268 208" fill="none" stroke="${c.haze}" stroke-opacity=".9" stroke-width="4.5"/><path d="M-10 160Q70 152 122 172T268 208" fill="none" stroke="${c.dark}" stroke-width="1" stroke-dasharray="5 5"/>`;
    for (const [x, y, k] of [[24, 124, 9], [44, 128, 6.5], [84, 141, 8], [8, 142, 11]]) {
      s += `<path d="M${x - k * 0.1} ${y}h${k * 0.2}v${k * 0.9}h${-k * 0.2}Z" fill="${c.dark}"/><ellipse cx="${x}" cy="${y - k * 0.2}" rx="${k}" ry="${k * 0.62}" fill="${c.leaf}"/><ellipse cx="${x + k * 0.5}" cy="${y}" rx="${k * 0.7}" ry="${k * 0.42}" fill="${c.leaf}"/>`;
    }
    s += sails([[330, 164, 20]], c);
    // Surf line.
    s += `<path d="M150 146q18 10 34 24t44 18t56 22" fill="none" stroke="${c.glint}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
    return s + palm(300, 212, 70, 19, c.dark, 5) + palm(372, 212, 96, 22, c.dark, -5) + palm(394, 212, 70, 18, c.dark, 2) + `<path d="${hills(w, h, [[-10, 206], [240, 206], [320, 195], [410, 189]])}" fill="${c.dark}"/>`;
  },
};

for (const [slug, draw] of Object.entries(REGIONS)) {
  for (const [time, palette] of Object.entries(TIMES)) {
    const w = 400, h = 200, c = palette, r = rng(77), sunX = w * c.sunAt;
    const sunY = { morning: 88, day: 34, dusk: slug === 'orange-county' || slug === 'ventura-central-coast' ? 118 : 104, night: 38 }[time];
    const sunR = { morning: 17, day: 15, dusk: 22, night: 10 }[time];
    const stars = time === 'night' ? Array.from({ length: 34 }, () => `<circle cx="${n(r() * w)}" cy="${n(r() * 96)}" r="${n(0.4 + r() * 0.8)}" fill="#fff" opacity="${n(0.35 + r() * 0.6)}"/>`).join('') : '';
    writeFileSync(
      `${OUT}${slug}-${time}.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}" preserveAspectRatio="xMidYMax slice"><defs>` +
        `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset=".5" stop-color="${c.sky[1]}"/><stop offset=".78" stop-color="${c.sky[2]}"/></linearGradient>` +
        `<linearGradient id="sea" x2="0" y2="1"><stop stop-color="${c.sea}"/><stop offset="1" stop-color="${c.seaLow}"/></linearGradient>` +
        `<radialGradient id="glow"><stop stop-color="${c.sun}" stop-opacity=".85"/><stop offset=".35" stop-color="${c.sun}" stop-opacity=".3"/><stop offset="1" stop-color="${c.sun}" stop-opacity="0"/></radialGradient></defs>` +
        `<rect width="${w}" height="${h}" fill="url(#sky)"/>${stars}` +
        `<circle cx="${n(sunX)}" cy="${sunY}" r="${sunR * 4.2}" fill="url(#glow)"/><circle cx="${n(sunX)}" cy="${sunY}" r="${sunR}" fill="${c.sun}"/>` +
        (time === 'night' ? '' : clouds([[40, 52, 90], [250, 40, 120], [180, 74, 64]], c.haze, time === 'dusk' ? 0.4 : 0.72)) +
        `${draw(c, w, h)}</svg>`
    );
  }
}

/** Saddleback at last light, behind a treeline. Sky is left clear so the page can paint it. */
function evening(name, { h, seed, sun, k, palms }) {
  const w = 1600, r = rng(seed), up = (v) => h - (340 - v) * k;
  const peaks = (list) => list.map(([x, height, width]) => [x, height * k, width]);
  let s = `<defs><radialGradient id="g"><stop stop-color="#FFF0C2" stop-opacity=".95"/><stop offset=".25" stop-color="#FFC27F" stop-opacity=".55"/><stop offset="1" stop-color="#FF9B6B" stop-opacity="0"/></radialGradient><linearGradient id="m1" x2="0" y2="1"><stop stop-color="#A8718F"/><stop offset="1" stop-color="#E79A83"/></linearGradient><linearGradient id="m2" x2="0" y2="1"><stop stop-color="#5D4A85"/><stop offset="1" stop-color="#93658C"/></linearGradient><linearGradient id="m3" x2="0" y2="1"><stop stop-color="#2C3673"/><stop offset="1" stop-color="#3E3F7D"/></linearGradient></defs>`;
  // The glow has to fade out inside the picture, or its cut edge shows against the sky.
  const sunY = up(172);
  s += `<ellipse cx="${sun}" cy="${n(sunY)}" rx="${n(sunY * 2.7)}" ry="${n(sunY)}" fill="url(#g)"/><circle cx="${sun}" cy="${n(sunY)}" r="${n(40 * (0.4 + k * 0.6))}" fill="#FFF3CF"/>`;
  if (k === 1) s += clouds([[180, 70, 330], [620, 40, 260], [1130, 74, 380], [900, 112, 230], [420, 124, 210]], '#FFC9A0', 0.42);
  s += `<path d="${ridge({ seed: 9, w, h, base: up(226), amp: 30 * k, step: 26, peaks: peaks([[250, 60, 330], [560, 40, 220], [1430, 74, 330]]) })}" fill="url(#m1)"/>`;
  s += `<path d="${ridge({ seed: 31, w, h, base: up(264), amp: 20 * k, step: 22, peaks: peaks([[610, 138, 330], [790, 122, 300], [1180, 44, 260], [90, 56, 260]]) })}" fill="url(#m2)"/>`;
  s += `<path d="${ridge({ seed: 52, w, h, base: up(292), amp: 26 * k, step: 34, rough: 0.6, peaks: peaks([[330, 44, 260], [1330, 56, 300], [980, 20, 200]]) })}" fill="url(#m3)"/>`;
  // Broadleaf trees along the back fence.
  let trees = `M-10 ${h + 5}V${n(up(318))}`;
  for (let x = -10; x < w + 20; ) {
    const size = (14 + r() ** 2 * 62) * (0.5 + k * 0.5);
    trees += `Q${n(x + size / 2)} ${n(up(312) - size * (0.35 + r() * 0.35))} ${n(x + size)} ${n(up(316 + r() * 6))}`;
    x += size;
  }
  s += `<path d="${trees}V${h + 5}Z" fill="#141E4A"/>`;
  for (const [x, height, crown, lean] of palms) s += palm(x, h - 6, height, crown, '#141E4A', lean);
  writeFileSync(`${OUT}${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax slice">${s}</svg>`);
}

// Behind the homepage field.
evening('evening', {
  h: 340, k: 1, seed: 1234, sun: 1010,
  palms: [
    [48, 188, 34, 8], [96, 128, 28, -6], [150, 108, 25, 5], [392, 128, 27, 6], [430, 168, 31, -5], [560, 104, 24, 4],
    [732, 118, 25, -4], [904, 128, 26, 5], [1108, 150, 29, 6], [1142, 112, 25, -4], [1300, 176, 33, -8], [1352, 226, 37, 8],
    [1394, 150, 30, 4], [1528, 200, 35, -8], [1572, 154, 31, 5],
  ],
});

// Behind page titles: lower and quieter, with the interest off to the right.
evening('evening-low', {
  h: 200, k: 0.5, seed: 77, sun: 1140,
  palms: [
    [36, 74, 17, 4], [62, 54, 14, -3], [408, 50, 13, 3], [700, 56, 14, -3], [724, 42, 12, 3], [968, 64, 15, 4],
    [1262, 92, 19, -5], [1292, 122, 22, 6], [1322, 80, 17, 3], [1530, 100, 20, -5], [1558, 74, 16, 4],
  ],
});

/** The same treeline as a silhouette, for the top edge of the footer. */
{
  const w = 1600, h = 120, r = rng(808), fill = '#0B1636';
  let trees = `M-10 ${h + 5}V104`;
  for (let x = -10; x < w + 20; ) {
    const k = 12 + r() ** 2 * 54;
    trees += `Q${n(x + k / 2)} ${n(98 - k * (0.3 + r() * 0.35))} ${n(x + k)} ${n(102 + r() * 5)}`;
    x += k;
  }
  let s = `<path d="${trees}V${h + 5}Z" fill="${fill}"/>`;
  for (const [x, height, crown, lean] of [[70, 82, 17, 4], [96, 58, 14, -3], [330, 52, 13, 3], [356, 74, 16, -3], [690, 50, 12, 3], [1010, 66, 15, 4], [1034, 48, 12, -3], [1296, 78, 17, -4], [1322, 92, 18, 4], [1350, 60, 14, 3], [1530, 70, 16, -4]]) {
    s += palm(x, 110, height, crown, fill, lean);
  }
  for (const x of [200, 520, 860, 1180, 1440]) {
    s += `<path d="M${x - 1.2} 110V34h2.4V110Z" fill="${fill}"/><path d="M${x - 11} 26h22v9h-22Z" fill="${fill}"/>`;
    for (let i = 0; i < 4; i++) s += `<circle cx="${n(x - 7.8 + i * 5.2)}" cy="30.5" r="1.7" fill="#FFD43B"/>`;
  }
  writeFileSync(`${OUT}treeline.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax slice">${s}</svg>`);
}
