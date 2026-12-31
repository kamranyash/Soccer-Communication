// Checks data/tournaments.json. Run after every edit: node scripts/check-tournaments.mjs
// Prints each problem and exits 1 if there are any.
import { readFileSync } from 'node:fs';
import { z } from 'zod';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// The allowed names live in lib/options.ts, so read them from there instead of repeating them.
const options = read('lib/options.ts');
const quoted = (text) => [...text.matchAll(/'([^']+)'/g)].map((m) => m[1]);
const REGIONS = [...options.matchAll(/^ {4}name: '([^']+)'/gm)].map((m) => m[1]);
const AGES = ['U6', 'U7', ...quoted(options.match(/export const AGE_GROUPS = \[([^\]]+)\]/)[1])];

const day = z
  .string()
  .regex(/^20\d\d-\d\d-\d\d$/)
  .refine((d) => !isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), 'not a real date');
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
const text = (max) => z.string().trim().min(2).max(max).nullable();

const tournament = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)+$/).max(90),
    name: z.string().trim().min(3).max(100),
    host: z.string().trim().min(2).max(80),
    starts: day,
    ends: day,
    ages: z.array(z.enum(AGES)).min(1).nullable(),
    gender: z.enum(['Boys', 'Girls', 'Boys and girls']).nullable(),
    region: z.enum(REGIONS),
    city: text(60),
    place: text(140),
    fee: text(80),
    deadline: day.nullable(),
    openSince: day.optional(),
    note: text(240),
    aysoOnly: z.literal(true).optional(),
    url: z.string().url().startsWith('http'),
    checkedOn: day.refine((d) => d <= today, 'is in the future'),
  })
  .strict()
  .superRefine((t, ctx) => {
    const fail = (message) => ctx.addIssue({ code: 'custom', message });
    if (t.ends < t.starts) fail('ends before it starts');
    if (Date.parse(t.ends) - Date.parse(t.starts) > 7 * 864e5) fail('runs over a week; split it by weekend');
    if (t.deadline && t.deadline > t.starts) fail('the deadline is after it starts');
    if (t.openSince && t.openSince > t.starts) fail('sign-ups open after it starts');
    const order = (t.ages ?? []).map((a) => AGES.indexOf(a));
    if (order.some((n, i) => i && n !== order[i - 1] + 1)) fail('ages must be in order with none skipped');
    if (/@|\d{3}[ .-]\d{4}/.test(`${t.note ?? ''} ${t.place ?? ''}`)) fail('leave out emails and phone numbers');
  });

const problems = [];
let all = [];
try {
  all = z.array(z.unknown()).parse(JSON.parse(read('data/tournaments.json')));
} catch (error) {
  problems.push(`data/tournaments.json is not a JSON list: ${error.message}`);
}

const seen = new Set();
for (const item of all) {
  const name = item?.id ?? JSON.stringify(item).slice(0, 60);
  const result = tournament.safeParse(item);
  if (!result.success) {
    for (const issue of result.error.issues) problems.push(`${name}: ${[issue.path.join('.'), issue.message].filter(Boolean).join(': ')}`);
    continue;
  }
  const { id, starts, region } = result.data;
  const same = `${result.data.name}|${starts}|${region}`;
  if (seen.has(id)) problems.push(`${id}: the id is used twice`);
  if (seen.has(same)) problems.push(`${id}: listed twice`);
  seen.add(id).add(same);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`${all.length} tournaments, all fine`);
