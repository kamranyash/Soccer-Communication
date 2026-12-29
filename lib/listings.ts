import data from '@/data/tryouts.json';
import { formatTime, joinParts, PAST_AFTER_MS, parsePacific } from './format';
import { regionByName } from './options';
import type { Filters } from './queries';

/**
 * Tryouts found on clubs' own websites. The daily search edits data/tryouts.json;
 * run `node scripts/check-tryouts.mjs` after any change to it.
 */
export type Session = {
  /** YYYY-MM-DD, Pacific. */
  date: string;
  /** HH:MM, 24-hour. Left out when the club hasn't said. */
  start?: string;
  end?: string;
  /** Field and city. Left out when the club hasn't said. */
  place?: string;
};

export type Listing = {
  id: string;
  club: string;
  ages: string[];
  gender: 'Boys' | 'Girls' | 'Boys and girls' | null;
  /** Only leagues the club's page names for this tryout. */
  levels: string[];
  region: string;
  /** "on": held on these dates. "from": they begin that day. "week": some time that week. */
  starts: 'on' | 'from' | 'week';
  sessions: Session[];
  note?: string;
  /** The page on the club's site that shows the dates. */
  url: string;
  foundOn: string;
  checkedOn: string;
};

export const LISTINGS = data as Listing[];
const DAY_MS = 24 * 60 * 60 * 1000;

/** Without a time, noon stands in. Check `start` before showing one. */
export const sessionDate = (s: Session) => parsePacific(`${s.date}T${s.start ?? '12:00'}`)!;

function isOver(listing: Listing, s: Session) {
  // 21:00 plus the usual three hours is midnight, so an untimed session lasts the whole day.
  const ends = parsePacific(`${s.date}T${s.start ?? '21:00'}`)!.getTime() + PAST_AFTER_MS;
  return ends + (listing.starts === 'on' ? 0 : 6 * DAY_MS) < Date.now();
}

export const upcomingSessions = (l: Listing) => l.sessions.filter((s) => !isOver(l, s));

/** The session to show on a card: the next one, or the last if they are all over. */
export const nextSession = (l: Listing) => upcomingSessions(l)[0] ?? l.sessions[l.sessions.length - 1];

export function agesLabel(ages: string[]) {
  return ages.length > 1 ? `${ages[0]} ${ages.length > 2 ? 'to' : 'and'} ${ages[ages.length - 1]}` : ages[0];
}

export const listingTitle = (l: Listing) =>
  [agesLabel(l.ages), l.gender?.toLowerCase(), 'tryouts'].filter(Boolean).join(' ');

/** Places end with the city ("Allen Field, La Jolla"). Null if one doesn't, or if the dates are in different cities. */
export function listingCity(l: Listing) {
  const cities = l.sessions.map((s) => s.place?.match(/, ([^,]+)$/)?.[1]);
  const [city] = cities;
  return city && !/\d|field|school|center|complex/i.test(city) && cities.every((c) => c === city) ? city : null;
}

/** Goes before the date. */
export const WHEN = { on: '', from: 'Starting ', week: 'Week of ' };
export const timeOf = (s: Session) =>
  s.start && joinParts(formatTime(sessionDate(s)), s.end && formatTime(sessionDate({ ...s, start: s.end }))).join(' to ');

export const sourceName = (l: Listing) => new URL(l.url).hostname.replace(/^www\./, '');

export const listingPath = (l: Listing) => `/tryouts/${regionByName(l.region)!.slug}/${l.id}`;

export const getListing = (id: string) => LISTINGS.find((l) => l.id === id);

export type FirstDate = { date: Date; clubs: number };

/** The first day among these tryouts, and how many clubs hold them. */
export const firstDate = (listings: Listing[]): FirstDate | null =>
  listings.length
    ? {
        date: new Date(Math.min(...listings.map((l) => sessionDate(nextSession(l)).getTime()))),
        clubs: new Set(listings.map((l) => l.club)).size,
      }
    : null;

export function findListings(f: Filters): Listing[] {
  const words = f.search?.toLowerCase().split(/\s+/) ?? [];
  if (f.type && f.type !== 'TRYOUT') return [];
  return LISTINGS.filter((l) => {
    if (!upcomingSessions(l).length) return false;
    if (f.region && l.region !== f.region) return false;
    if (f.level && !l.levels.includes(f.level)) return false;
    if (f.gender && !l.gender?.toLowerCase().includes(f.gender.toLowerCase())) return false;
    if (f.suits && l.gender && l.gender !== 'Boys and girls' && l.gender !== f.suits) return false;
    if (f.ageGroup && !l.ages.includes(f.ageGroup)) return false;
    const text = [l.club, listingTitle(l), ...l.ages, ...l.levels, l.region, ...l.sessions.map((s) => s.place), l.note]
      .join(' ')
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
