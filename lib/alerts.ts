import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Resend } from 'resend';
import { alertEmail, type Found } from './alert-email';
import { prisma } from './db';
import { LISTINGS } from './listings';
import type { Side } from './options';
import { listSpots, type Spot } from './queries';
import { appUrl } from './site';

export type Wanted = { ageGroup: string; gender: string; region: string };

/** Resend's free plan stops at 100 emails a day, and signing up needs some of them. The rest go out the next day. */
const EMAILS_A_DAY = 60;

const chosen = { ageGroup: true, gender: true, region: true } as const;

export const getAlert = (userId: string) => prisma.tryoutAlert.findUnique({ where: { userId }, select: chosen });

/** Writes down which listings are on the site now. Any that weren't there last time are new. */
async function noteListings(now: Date) {
  const seen = new Map((await prisma.foundListing.findMany()).map((l) => [l.id, l.foundAt]));
  const fresh = LISTINGS.filter((l) => !seen.has(l.id));
  if (fresh.length) {
    await prisma.foundListing.createMany({ data: fresh.map(({ id }) => ({ id, foundAt: now })), skipDuplicates: true });
    for (const { id } of fresh) seen.set(id, now);
  }
  return seen;
}

/** Turns the emails on, for tryouts from now on, or changes what they're about. A change keeps what today's email was going to have. */
export async function turnOn(userId: string, wanted: Wanted) {
  const since = new Date();
  await noteListings(since);
  await prisma.tryoutAlert.upsert({
    where: { userId },
    create: { userId, ...wanted, since },
    update: wanted,
  });
  // Saves answering the same question again on the profile.
  await prisma.playerProfile.updateMany({ where: { userId, gender: null }, data: { gender: wanted.gender } });
}

export const turnOff = (userId: string) => prisma.tryoutAlert.deleteMany({ where: { userId } });

// ---------------------------------------------------------------------------
// The link at the bottom of each email, which works without signing in.

function stopKey(accountId: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error('Missing NEXTAUTH_SECRET');
  return createHmac('sha256', secret).update(`stop tryout alerts for ${accountId}`).digest('base64url');
}

export const stopQuery = (accountId: string) => new URLSearchParams({ who: accountId, key: stopKey(accountId) }).toString();

/** Whose emails a link stops, or null if we didn't make the link. */
export function readStop(who: unknown, key: unknown): string | null {
  if (typeof who !== 'string' || typeof key !== 'string') return null;
  const [given, right] = [Buffer.from(key), Buffer.from(stopKey(who))];
  return given.length === right.length && timingSafeEqual(given, right) ? who : null;
}

/** Everything that goes to one address: a player's own, or all of a parent's children's. */
const goingTo = (accountId: string) => ({ user: { OR: [{ id: accountId }, { parentId: accountId }] } });

export const countAlerts = (accountId: string) => prisma.tryoutAlert.count({ where: goingTo(accountId) });
export const stopAll = (accountId: string) => prisma.tryoutAlert.deleteMany({ where: goingTo(accountId) });

// ---------------------------------------------------------------------------
// The daily run

/**
 * Emails everyone who asked about tryouts that are new since their last one. Safe to run twice: whoever
 * is done has moved on to `now`, so there's nothing new for them the second time.
 */
export async function sendAlerts(now = new Date()) {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) throw new Error('Email disabled: missing RESEND_API_KEY or EMAIL_FROM');
  const resend = new Resend(RESEND_API_KEY);

  const foundAt = await noteListings(now);
  const approvedAt = new Map(
    (await prisma.coachProfile.findMany({ select: { userId: true, approvedAt: true } })).map((c) => [c.userId, c.approvedAt])
  );
  const alerts = await prisma.tryoutAlert.findMany({
    where: { since: { lt: now }, user: { emailVerified: { not: null } } },
    select: { userId: true, since: true, ...chosen, user: { select: { email: true, parent: { select: { id: true, email: true } } } } },
    // Whoever has waited longest goes first, so nobody is left out twice.
    orderBy: [{ since: 'asc' }, { userId: 'asc' }],
  });

  const lists = new Map<string, Promise<Spot[]>>();
  const spotsFor = ({ ageGroup, gender, region }: Wanted) => {
    const key = [ageGroup, gender, region].join('|');
    const list = lists.get(key) ?? listSpots({ ageGroup, region, suits: gender as Side, type: 'TRYOUT', approvedOnly: true }, 500).then((l) => l.items);
    lists.set(key, list);
    return list;
  };
  const isNew = (spot: Spot, since: Date) => {
    // What a coach posted while waiting for approval is new on the day they get it.
    const approved = spot.kind === 'post' && approvedAt.get(spot.coach.userId);
    const at = spot.kind !== 'post' ? foundAt.get(spot.id) : approved && approved > spot.createdAt ? approved : spot.createdAt;
    return !!at && at > since && at <= now;
  };

  const families = new Map<string, typeof alerts>();
  for (const alert of alerts) {
    const id = alert.user.parent?.id ?? alert.userId;
    families.set(id, [...(families.get(id) ?? []), alert]);
  }

  const result = { sent: 0, nothingNew: 0, failed: 0, waiting: 0 };
  let stopped = false;
  for (const [accountId, theirs] of families) {
    const email = theirs[0].user.parent?.email ?? theirs[0].user.email;
    // Two children after the same thing share a list.
    const news = new Map<string, Found>();
    for (const { since, ageGroup, gender, region } of theirs) {
      const key = [ageGroup, gender, region].join('|');
      const spots = (await spotsFor({ ageGroup, gender, region })).filter((spot) => isNew(spot, since));
      const listed = news.get(key)?.spots ?? [];
      const all = [...listed, ...spots.filter((s) => !listed.some((l) => l.id === s.id))];
      if (all.length) news.set(key, { ageGroup, gender, region, spots: all });
    }

    if (news.size && (stopped || result.sent >= EMAILS_A_DAY)) {
      result.waiting++;
      continue;
    }
    // Taken before sending, so two runs at once can't both write to them.
    const { count } = await prisma.tryoutAlert.updateMany({
      where: { OR: theirs.map(({ userId, since }) => ({ userId, since })) },
      data: { since: now },
    });
    if (!count) continue;
    if (!news.size || !email) {
      result.nothingNew++;
      continue;
    }

    const stop = stopQuery(accountId);
    const { error } = await resend.emails
      .send({
        from: EMAIL_FROM,
        to: email,
        ...alertEmail([...news.values()], `${appUrl()}/alerts/stop?${stop}`),
        headers: {
          'List-Unsubscribe': `<${appUrl()}/api/alerts/stop?${stop}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      })
      .catch((error: Error) => ({ error }));
    if (!error) {
      result.sent++;
      continue;
    }
    // Back to where they were, so tomorrow's run tries again.
    result.failed++;
    console.error('[alerts] Email not sent:', error.name, error.message);
    for (const { userId, since } of theirs) {
      await prisma.tryoutAlert.updateMany({ where: { userId, since: now }, data: { since } });
    }
    // Out of emails for today, so the others would fail too.
    if (/quota|rate_limit/.test(error.name)) stopped = true;
  }
  return result;
}
