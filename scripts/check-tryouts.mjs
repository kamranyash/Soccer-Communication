// Checks data/tryouts.json. Run after every edit: node scripts/check-tryouts.mjs
// Prints each problem and exits 1 if there are any.
import { readFileSync } from 'node:fs';
import { z } from 'zod';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// The allowed names live in lib/options.ts, so read them from there instead of repeating them.
const options = read('lib/options.ts');
const quoted = (text) => [...text.matchAll(/'([^']+)'/g)].map((m) => m[1]);
const REGIONS = [...options.matchAll(/^ {4}name: '([^']+)'/gm)].map((m) => m[1]);
const LEVELS = quoted(options.match(/export const LEVELS = \[([^\]]+)\]/)[1]);
const AGES = ['U6', 'U7', ...quoted(options.match(/export const AGE_GROUPS = \[([^\]]+)\]/)[1])];

const day = z
  .string()
  .regex(/^20\d\d-\d\d-\d\d$/)
  .refine((d) => !isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), 'not a real date');
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
const pastOrToday = day.refine((d) => d <= today, 'is in the future');

const listing = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)+$/).max(90),
    club: z.string().trim().min(2).max(80),
    ages: z.array(z.enum(AGES)).min(1),
    gender: z.enum(['Boys', 'Girls', 'Boys and girls']).nullable(),
    levels: z.array(z.enum(LEVELS)),
    region: z.enum(REGIONS),
    starts: z.enum(['on', 'from', 'week']),
    sessions: z
      .array(z.object({ date: day, start: time.optional(), end: time.optional(), place: z.string().trim().min(3).max(140).optional() }).strict())
      .min(1),
    note: z.string().trim().min(5).max(240).optional(),
    url: z.string().url().startsWith('http'),
    foundOn: pastOrToday,
    checkedOn: pastOrToday,
  })
  .strict()
  .superRefine((l, ctx) => {
    const fail = (message) => ctx.addIssue({ code: 'custom', message });
    const dates = l.sessions.map((s) => s.date + (s.start ?? ''));
    if (dates.some((d, i) => i && d < dates[i - 1])) fail('sessions must be in date order');
    if (new Set(dates).size !== dates.length) fail('the same session is listed twice');
    if (l.sessions.some((s) => s.end && (!s.start || s.end <= s.start))) fail('a session ends before it starts');
    if (l.sessions.some((s) => s.date > `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`)) fail('a date is more than a year away');
    if (l.checkedOn < l.foundOn) fail('checkedOn is before foundOn');
    const order = l.ages.map((a) => AGES.indexOf(a));
    if (order.some((n, i) => i && n !== order[i - 1] + 1)) fail('ages must be in order with none skipped; split the listing instead');
    if (/@|\d{3}[ .-]\d{4}/.test(`${l.note ?? ''} ${l.sessions.map((s) => s.place).join(' ')}`)) fail('leave out emails and phone numbers');
  });

const problems = [];
let all = [];
try {
  all = z.array(z.unknown()).parse(JSON.parse(read('data/tryouts.json')));
} catch (error) {
  problems.push(`data/tryouts.json is not a JSON list: ${error.message}`);
}

const seen = new Map();
for (const item of all) {
  const name = item?.id ?? JSON.stringify(item).slice(0, 60);
  const result = listing.safeParse(item);
  if (!result.success) {
    for (const issue of result.error.issues) problems.push(`${name}: ${[issue.path.join('.'), issue.message].filter(Boolean).join(': ')}`);
    continue;
  }
  const l = result.data;
  const same = [l.club, l.region, l.gender, l.ages.join(), l.sessions.map((s) => s.date + s.start + s.place).join()].join('|').toLowerCase();
  for (const key of [l.id, same]) {
    if (seen.has(key)) problems.push(`${name}: duplicate of ${seen.get(key)}`);
    seen.set(key, name);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
const upcoming = all.filter((l) => l.sessions.some((s) => s.date >= today));
console.log(`${all.length} listings are valid, ${upcoming.length} still coming up.`);
for (const region of REGIONS) console.log(`  ${region}: ${upcoming.filter((l) => l.region === region).length}`);
