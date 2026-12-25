/**
 * Draws the pictures at the top of the account emails: the Ball Bear, in the site's own photos.
 * Run with `node scripts/draw-email-art.mjs`. Needs ffmpeg.
 * Mail apps keep pictures for a long time, so a changed one needs a new file name.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { BEAR_INK, BEAR_MARKUP, BEAR_VIEWBOX } from '../lib/bear.ts';

const OUT = 'public/email';
// Laid out at the 600 by 300 it's shown at.
const W = 600;
const H = 300;

const crop = (photo, box, scale) =>
  sharp(`public/photos/${photo}.webp`).extract(box).resize(W * scale, H * scale).removeAlpha().png().toBuffer();

const EYES = '<circle cx="33" cy="42.5" r="5" stroke="none"/><circle cx="67" cy="42.5" r="5" stroke="none"/>';
const SHUT = `<path d="M27.5 43.5q5.5 3.6 11 0M61.5 43.5q5.5 3.6 11 0" fill="none" stroke-width="3"/>`;
if (!BEAR_MARKUP.includes(EYES)) throw new Error('The bear has changed. Update EYES to match lib/bear.ts.');

/** The bear standing on the grass at (x, ground), `r` across the ball from its middle. */
function bear({ x, ground, r, turn = 0, blink = false }) {
  const k = r / 37;
  const y = ground - r;
  return `
    <ellipse cx="${x + r * 0.18}" cy="${ground - r * 0.04}" rx="${r * 0.98}" ry="${r * 0.17}" fill="#04120a" opacity=".75" filter="url(#soft)"/>
    <g transform="translate(${x} ${y}) rotate(${turn}) scale(${k}) translate(-50 -57)">${blink ? BEAR_MARKUP.replace(EYES, SHUT) : BEAR_MARKUP}</g>`;
}

const layer = (inside, scale) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}"><defs><filter id="soft" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="3.2"/></filter></defs>${inside}</svg>`
  );

/** Rolls into the goal once, then blinks. Outlook only shows the first frame, so that one has to work alone. */
async function goal() {
  const scale = 1.6;
  const back = await crop('goal-2000', { left: 250, top: 95, width: 1500, height: 750 }, scale);
  const from = { x: 118, ground: 284, r: 62 };
  const to = { x: 300, ground: 221, r: 41 };
  const mix = (a, b, t) => a + (b - a) * t;

  const frames = [];
  const ROLL = 24;
  for (let i = 0; i <= ROLL; i++) {
    const t = 1 - (1 - i / ROLL) ** 2.2;
    frames.push({
      x: mix(from.x, to.x, t) + Math.sin(t * Math.PI) * 34,
      ground: mix(from.ground, to.ground, t),
      r: mix(from.r, to.r, t),
      turn: 720 * t,
      hold: i === 0 ? 14 : i === ROLL ? 12 : 1,
    });
  }
  frames.push({ ...to, blink: true, hold: 3 }, { ...to, hold: 5 }, { ...to, blink: true, hold: 3 }, { ...to, hold: 1 });

  const dir = mkdtempSync(join(tmpdir(), 'email-art-'));
  let n = 0;
  for (const { hold, ...at } of frames) {
    const png = await sharp(back).composite([{ input: layer(bear(at), scale) }]).png().toBuffer();
    for (let i = 0; i < hold; i++) writeFileSync(join(dir, `${String(n++).padStart(3, '0')}.png`), png);
  }
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-framerate', '20', '-i', join(dir, '%03d.png'),
    '-vf', 'split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
    '-loop', '-1', join(OUT, 'goal.gif'),
  ]);
  rmSync(dir, { recursive: true });
}

/** Lined up for a corner. */
async function corner() {
  const scale = 2;
  const back = await crop('corner-1500', { left: 0, top: 250, width: 1500, height: 750 }, scale);
  await sharp(back)
    .composite([{ input: layer(bear({ x: 176, ground: 206, r: 52 }), scale) }])
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(join(OUT, 'corner.jpg'));
}

/** The bear and the name side by side, on the night blue so it holds up wherever it lands. */
async function logo() {
  const wordmark = await sharp('public/wordmark.svg', { density: 300 }).resize({ height: 126 }).png().toBuffer();
  const mark = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BEAR_VIEWBOX}" width="144" height="133">${BEAR_MARKUP}</svg>`)).png().toBuffer();
  const { width } = await sharp(wordmark).metadata();
  await sharp({ create: { width: 144 + 30 + width, height: 133, channels: 3, background: BEAR_INK } })
    .composite([{ input: mark, left: 0, top: 0 }, { input: wordmark, left: 174, top: 4 }])
    .png({ palette: true, colours: 64 })
    .toFile(join(OUT, 'logo.png'));
}

await Promise.all([goal(), corner(), logo()]);
