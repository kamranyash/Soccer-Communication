/** The game on a member's home page: five goals a day past the bear. Used on both sides, so nothing secret in here. */

/** Goals that finish a day. */
export const DAY_GOAL = 5;

/** What the server knows when the page opens. The page adds the goals scored since. */
export type Play = {
  /** Today, YYYY-MM-DD in Pacific time. */
  day: string;
  goals: number;
  saves: number;
  /** Goals before today, in all. */
  before: number;
  /** Most goals in a row, ever. */
  best: number;
  /** Finished days in a row up to yesterday. */
  streak: number;
  /** The most finished days in a row there have been, up to yesterday. */
  longest: number;
  /** Monday to Sunday of this week, and whether each day is finished. */
  week: { day: string; done: boolean }[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** The day `n` days after another one. Works on the plain date, so clock changes don't matter. */
export const dayAfter = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** Finished days in a row that end on `last`. */
export function streakTo(last: string, done: Set<string>) {
  let n = 0;
  while (done.has(dayAfter(last, -n))) n++;
  return n;
}

export const longestStreak = (done: Set<string>) =>
  Math.max(0, ...[...done].filter((day) => !done.has(dayAfter(day, 1))).map((day) => streakTo(day, done)));

/** Monday to Sunday of the week `day` is in. */
export function weekOf(day: string) {
  const sinceMonday = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => dayAfter(day, i - sinceMonday));
}
