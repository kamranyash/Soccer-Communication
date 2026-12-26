import 'server-only';
import { createHmac } from 'node:crypto';
import { headers } from 'next/headers';
import { prisma } from './db';
import { Refusal } from './refusal';

/** How many times each thing may be tried, in how many minutes. */
const LIMITS = {
  /** Wrong passwords only. A right one gives its try back. */
  signInEmail: [10, 15],
  signInPlace: [30, 15],
  // High enough for a whole team signing up on the club's Wi-Fi.
  signUp: [20, 60],
  resetEmail: [3, 60],
  resetPlace: [10, 60],
  contact: [5, 60],
  /** Conversations with someone new. */
  conversation: [20, 24 * 60],
  messageFast: [20, 1],
  messageDay: [300, 24 * 60],
  report: [10, 24 * 60],
  /** Emails to the admins. Counted apart, so a pile of one kind can't hide the other. */
  coachEmail: [10, 24 * 60],
  reportEmail: [10, 24 * 60],
} as const;

type What = keyof typeof LIMITS;

/** Scrambled with our own key, so the table never says whose email or IP address it's about. */
function keyFor(what: What, who: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error('Missing NEXTAUTH_SECRET');
  return createHmac('sha256', secret).update(`limit ${what} ${who.trim().toLowerCase()}`).digest('base64url');
}

/**
 * Counts one more try and says if that's too many. It counts first and all in one step, so sending a
 * hundred at once doesn't get past it.
 */
export async function tooMany(what: What, who: string): Promise<boolean> {
  const [max, minutes] = LIMITS[what];
  const [{ count }] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetsAt")
    VALUES (${keyFor(what, who)}, 1, (now() AT TIME ZONE 'UTC') + ${minutes}::int * interval '1 minute')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetsAt" > (now() AT TIME ZONE 'UTC') THEN "RateLimit"."count" + 1 ELSE 1 END,
      "resetsAt" = CASE WHEN "RateLimit"."resetsAt" > (now() AT TIME ZONE 'UTC') THEN "RateLimit"."resetsAt" ELSE EXCLUDED."resetsAt" END
    RETURNING "count"`;
  // A first try is a good time to clear out the ones whose time is up.
  if (count === 1) await prisma.rateLimit.deleteMany({ where: { resetsAt: { lt: new Date() } } });
  return count > max;
}

/** Takes one try back, for something that turned out fine. */
export const giveBack = (what: What, who: string) =>
  prisma.rateLimit.updateMany({ where: { key: keyFor(what, who), count: { gt: 0 } }, data: { count: { decrement: 1 } } });

/** Starts someone's count over. */
export const startOver = (what: What, who: string) => prisma.rateLimit.deleteMany({ where: { key: keyFor(what, who) } });

/** For routes that use `respond`. */
export async function limit(what: What, who: string, message: string) {
  if (await tooMany(what, who)) throw new Refusal(429, message);
}

/**
 * Where a request came from. Vercel sets these headers itself, so visitors can't make them up.
 * One home gets a whole block of IPv6 addresses, so those count as one.
 */
export async function callerPlace(): Promise<string> {
  const list = await headers();
  const ip = (list.get('x-real-ip') ?? list.get('x-forwarded-for')?.split(',')[0] ?? 'unknown').trim();
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [start, end = ''] = ip.split('::');
  const [front, back] = [start, end].map((part) => part.split(':').filter(Boolean));
  const middle = ip.includes('::') ? Array(Math.max(0, 8 - front.length - back.length)).fill('0') : [];
  return [...front, ...middle, ...back].slice(0, 4).join(':');
}
