const TZ = 'America/Los_Angeles';

type Named = { firstName?: string | null; lastName?: string | null } | null | undefined;

export function fullName(p: Named, fallback = 'Unnamed') {
  return [p?.firstName, p?.lastName].map((s) => s?.trim()).filter(Boolean).join(' ') || fallback;
}

export function initials(p: Named) {
  return [p?.firstName, p?.lastName]
    .map((s) => s?.trim()?.[0]?.toUpperCase())
    .filter(Boolean)
    .join('');
}

/** "Rivera" as "R.", which is as much of a player's last name as visitors get. */
export const initialOnly = (lastName?: string | null) => (lastName?.trim() ? `${lastName.trim()[0].toUpperCase()}.` : null);

/** "Sam R.", for lists that can include kids. */
export const shortName = (p: Named, fallback = 'Player') =>
  fullName({ firstName: p?.firstName, lastName: initialOnly(p?.lastName) }, fallback);

/** Name to show for the other person in a conversation. Never their email. */
export function memberName(user: {
  playerProfile?: Named;
  coachProfile?: Named;
}) {
  if (user.coachProfile) return fullName(user.coachProfile, 'Coach');
  return fullName(user.playerProfile, 'Player');
}

export const joinParts = (...parts: (string | null | undefined)[]) =>
  parts.map((p) => p?.trim()).filter(Boolean) as string[];

// ---------------------------------------------------------------------------
// Dates. Every date on the site is a kickoff or tryout time in Southern
// California, so it is entered, stored and shown as Pacific time no matter
// where the server or the reader is.

function pacificOffsetMs(at: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TZ,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
      .formatToParts(at)
      .map((p) => [p.type, Number(p.value)])
  );
  const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return wall - Math.floor(at.getTime() / 1000) * 1000;
}

/** Reads a datetime-local value ("2027-02-06T18:00") as Pacific time. */
export function parsePacific(value?: string | null): Date | null {
  if (!value) return null;
  const wall = new Date(`${value.slice(0, 16)}:00Z`);
  if (isNaN(wall.getTime())) return null;
  const guess = new Date(wall.getTime() - pacificOffsetMs(wall));
  return new Date(wall.getTime() - pacificOffsetMs(guess));
}

/** The reverse of parsePacific, for filling a datetime-local input. */
export function toPacificInput(date?: Date | string | null) {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return new Date(d.getTime() + pacificOffsetMs(d)).toISOString().slice(0, 16);
}

const fmt = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...options });

export const formatDay = (d: Date | string) =>
  fmt({ weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(d));
export const formatDayTime = (d: Date | string) =>
  fmt({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(
    new Date(d)
  );
/** "Dec 24, 2026, 6:30 PM" */
export const formatStamp = (d: Date | string) =>
  fmt({ month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(d));
export const formatFullDay = (d: Date | string) =>
  fmt({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(d));
export const formatTime = (d: Date | string) =>
  fmt({ hour: 'numeric', minute: '2-digit' }).format(new Date(d));
export const timeRange = (start: Date | string, end: Date | string) => `${formatTime(start)} to ${formatTime(end)}`;
export const formatMonth = (d: Date | string) => fmt({ month: 'short' }).format(new Date(d));
export const formatDate = (d: Date | string) => fmt({ day: 'numeric' }).format(new Date(d));
export const formatWeekday = (d: Date | string) => fmt({ weekday: 'short' }).format(new Date(d));

/** The hour it is in Southern California, 0 to 23. */
export const pacificHour = (at = new Date()) => Number(fmt({ hour: 'numeric', hourCycle: 'h23' }).format(at));

/** "Today", "Tomorrow" or "In 5 days", going by the date in Southern California. */
export function daysAway(d: Date) {
  const day = (at: Date) => Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(at));
  const days = Math.round((day(d) - day(new Date())) / (24 * 60 * 60 * 1000));
  return days <= 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
}

/** A post stays listed until the end of a session that started on time. */
export const PAST_AFTER_MS = 3 * 60 * 60 * 1000;
export const isPast = (d?: Date | string | null) =>
  !!d && new Date(d).getTime() < Date.now() - PAST_AFTER_MS;

// ---------------------------------------------------------------------------

/** "U14 boys, ECRL" */
export const scrimmageTitle = (s: { ageGroup: string; gender: string; level: string }) =>
  `${s.ageGroup} ${s.gender.toLowerCase()}, ${s.level}`;

export const mapUrl = (place: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place}, CA`)}`;

/** Serves Cloudinary photos cropped to size instead of the full upload. */
export function thumb(url: string, size: number) {
  return url.includes('res.cloudinary.com') && url.includes('/image/upload/')
    ? url.replace('/image/upload/', `/image/upload/c_fill,g_face,w_${size * 2},h_${size * 2},f_auto,q_auto/`)
    : url;
}

export function excerpt(text: string, max = 155) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

/** Only allows redirects to paths on this site. */
export function safePath(path?: string | null, fallback = '/') {
  return path && /^\/(?![/\\])/.test(path) ? path : fallback;
}
