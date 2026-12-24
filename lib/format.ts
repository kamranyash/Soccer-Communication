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
export const formatFullDay = (d: Date | string) =>
  fmt({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(d));
export const formatTime = (d: Date | string) =>
  fmt({ hour: 'numeric', minute: '2-digit' }).format(new Date(d));
export const formatMonth = (d: Date | string) => fmt({ month: 'short' }).format(new Date(d));
export const formatDate = (d: Date | string) => fmt({ day: 'numeric' }).format(new Date(d));
export const formatWeekday = (d: Date | string) => fmt({ weekday: 'short' }).format(new Date(d));

/** A post stays listed until the end of a session that started on time. */
export const PAST_AFTER_MS = 3 * 60 * 60 * 1000;
export const isPast = (d?: Date | string | null) =>
  !!d && new Date(d).getTime() < Date.now() - PAST_AFTER_MS;

// ---------------------------------------------------------------------------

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

/** The artwork for a region, at the time of day something happens there. */
export function sceneUrl(regionSlug?: string | null, date?: Date | string | null) {
  const hour = date ? Number(toPacificInput(date).slice(11, 13)) : 12;
  const time = hour < 11 ? 'morning' : hour < 16 ? 'day' : hour < 19 ? 'dusk' : 'night';
  return regionSlug ? `/scenes/${regionSlug}-${time}.svg` : null;
}
