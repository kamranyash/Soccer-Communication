import 'server-only';
import { prisma } from './db';
import { DAY_GOAL, dayAfter, longestStreak, streakTo, weekOf, type Play } from './play-rules';
import { today } from './tournament-dates';

/** How someone has done against the bear. */
export async function getPlay(userId: string): Promise<Play> {
  const day = today();
  const rows = await prisma.playDay.findMany({ where: { userId }, select: { day: true, goals: true, saves: true, best: true } });
  const now = rows.find((r) => r.day === day);
  const earlier = rows.filter((r) => r.day !== day);
  const done = new Set(earlier.filter((r) => r.goals >= DAY_GOAL).map((r) => r.day));
  return {
    day,
    goals: now?.goals ?? 0,
    saves: now?.saves ?? 0,
    before: earlier.reduce((sum, r) => sum + r.goals, 0),
    best: Math.max(0, ...rows.map((r) => r.best)),
    streak: streakTo(dayAfter(day, -1), done),
    longest: longestStreak(done),
    week: weekOf(day).map((d) => ({ day: d, done: d === day ? (now?.goals ?? 0) >= DAY_GOAL : done.has(d) })),
  };
}

/** Adds what someone just scored to today. */
export async function addPlay(userId: string, { goals, saves, best }: { goals: number; saves: number; best: number }) {
  await prisma.$executeRaw`
    INSERT INTO "PlayDay" ("userId", "day", "goals", "saves", "best")
    VALUES (${userId}, ${today()}, ${goals}, ${saves}, ${best})
    ON CONFLICT ("userId", "day") DO UPDATE SET
      "goals" = LEAST("PlayDay"."goals" + EXCLUDED."goals", 9999),
      "saves" = LEAST("PlayDay"."saves" + EXCLUDED."saves", 9999),
      "best" = GREATEST("PlayDay"."best", EXCLUDED."best")`;
}
