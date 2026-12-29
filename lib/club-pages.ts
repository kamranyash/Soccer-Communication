import { formatDate, formatFullDay, formatMonth, joinParts } from './format';
import { LISTINGS, WHEN, agesLabel, listingPath, nextSession, sessionDate, upcomingSessions, type Listing } from './listings';
import { REGIONS, TRYOUT_AGES } from './options';

/** A club and its tryouts coming up, soonest first. Listings that spell the club the same way share one. */
export type ClubTryouts = { slug: string; name: string; listings: Listing[] };

const slugFor = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const startsAt = (l: Listing) => sessionDate(nextSession(l)).getTime();

export const CLUB_SLUGS = [...new Set(LISTINGS.map((l) => slugFor(l.club)))];

export function clubsWithTryouts(): ClubTryouts[] {
  const clubs = new Map<string, ClubTryouts>();
  for (const listing of LISTINGS) {
    if (!upcomingSessions(listing).length) continue;
    const slug = slugFor(listing.club);
    const club = clubs.get(slug) ?? { slug, name: listing.club, listings: [] };
    club.listings.push(listing);
    clubs.set(slug, club);
  }
  return [...clubs.values()]
    .map((club) => ({ ...club, listings: club.listings.sort((a, b) => startsAt(a) - startsAt(b)) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const clubBySlug = (slug: string) => clubsWithTryouts().find((club) => club.slug === slug);

/** With only one tryout, the club's page would repeat that tryout's own page, so links go straight there. */
export const hasOwnPage = (club: ClubTryouts) => club.listings.length > 1;
export const clubHref = (club: ClubTryouts) => (hasOwnPage(club) ? `/clubs/${club.slug}` : listingPath(club.listings[0]));

/** The club's page, for a link from one of its tryouts. */
export function clubPageFor(listing: Listing) {
  const club = clubBySlug(slugFor(listing.club));
  return club && hasOwnPage(club) ? `/clubs/${club.slug}` : null;
}

export const clubAges = ({ listings }: ClubTryouts) => TRYOUT_AGES.filter((age) => listings.some((l) => l.ages.includes(age)));
export const clubRegions = ({ listings }: ClubTryouts) => REGIONS.filter((r) => listings.some((l) => l.region === r.name));

/** "U8 to U19, boys and girls", as far as the club has said. */
export function clubWho(club: ClubTryouts) {
  const ages = clubAges(club);
  const from = TRYOUT_AGES.indexOf(ages[0]);
  const unbroken = ages.every((age, i) => TRYOUT_AGES[from + i] === age);
  const said = club.listings.map((l) => l.gender?.toLowerCase() ?? '');
  const has = (side: string) => said.some((gender) => gender.includes(side));
  const who = said.includes('') ? '' : [has('boys') && 'boys', has('girls') && 'girls'].filter(Boolean).join(' and ');
  return joinParts(unbroken ? agesLabel(ages) : ages.join(', '), who).join(', ');
}

/** "Jan 11", with "Starting" or "Week of" where that's all the club has said. */
export function firstDay({ listings: [first] }: ClubTryouts) {
  const day = sessionDate(nextSession(first));
  return `${WHEN[first.starts]}${formatMonth(day)} ${formatDate(day)}`;
}

/** "The first is Monday, January 11, 2027." */
export function firstLine(club: ClubTryouts) {
  const lead = { on: 'The first is', from: 'They start', week: 'The first is the week of' }[club.listings[0].starts];
  return `${lead} ${formatFullDay(sessionDate(nextSession(club.listings[0])))}.`;
}

export const clubYear = ({ listings: [first] }: ClubTryouts) => nextSession(first).date.slice(0, 4);
