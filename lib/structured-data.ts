import { listingPath, listingTitle, sessionDate, type Listing, type Session } from './listings';
import { SITE_NAME, SITE_URL } from './site';
import { today, whoFor, withYear } from './tournament-dates';

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: `${SITE_URL}${item.path}`,
  })),
});

export const articleData = (page: { title: string; description: string; path: string; image?: string; published?: string; updated: string }) => ({
  '@type': 'Article',
  headline: page.title,
  description: page.description,
  url: `${SITE_URL}${page.path}`,
  mainEntityOfPage: `${SITE_URL}${page.path}`,
  image: `${SITE_URL}${page.image ?? '/opengraph-image'}`,
  ...(page.published && { datePublished: page.published }),
  dateModified: page.updated,
  inLanguage: 'en-US',
  author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  publisher: { '@id': `${SITE_URL}/#organization`, '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
});

const place = (location: string) => ({
  '@type': 'Place',
  name: location.split(',')[0],
  address: {
    '@type': 'PostalAddress',
    streetAddress: location,
    addressRegion: 'CA',
    addressCountry: 'US',
  },
});

const event = {
  '@type': 'SportsEvent',
  sport: 'Soccer',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
};

/** Only sessions with a set day and field: an event without both would be a guess. */
export function listingEvents(listing: Listing, sessions: Session[]) {
  if (listing.starts !== 'on') return [];
  const url = `${SITE_URL}${listingPath(listing)}`;
  const club = { '@type': 'SportsOrganization', name: listing.club, url: new URL(listing.url).origin };
  return sessions.flatMap((s) =>
    s.place
      ? [
          {
            ...event,
            name: `${listing.club} ${listingTitle(listing)}`,
            description: listing.note ?? `${listing.club} ${listingTitle(listing)} at ${s.place}.`,
            startDate: s.start ? sessionDate(s).toISOString() : s.date,
            ...(s.end && { endDate: sessionDate({ ...s, start: s.end }).toISOString() }),
            url,
            image: `${url}/opengraph-image`,
            location: place(s.place),
            organizer: club,
            performer: club,
          },
        ]
      : []
  );
}

export function tryoutEvent(post: {
  id: string;
  title: string;
  description: string;
  date: Date;
  location: string;
  region: string | null;
  club: string | null;
  coachUserId: string;
}) {
  const club = {
    '@type': 'SportsOrganization',
    name: post.club || SITE_NAME,
    url: `${SITE_URL}/coaches/${post.coachUserId}`,
  };
  return {
    ...event,
    name: post.title,
    description: post.description,
    startDate: post.date.toISOString(),
    url: `${SITE_URL}/posts/${post.id}`,
    image: `${SITE_URL}/posts/${post.id}/opengraph-image`,
    location: place(post.location),
    organizer: club,
    performer: club,
  };
}

/** "$460 to $560 a team" is 460, since Google asks for the lowest price. Null for a fee in any other words. */
function lowestFee(fee: string | null) {
  if (/^free\.?$/i.test(fee ?? '')) return 0;
  const price = fee?.match(/^\$(\d[\d,]*(?:\.\d\d)?)(?: to \$\d[\d,]*(?:\.\d\d)?)?(?: (?:a|per) team)?$/)?.[1];
  return price ? Number(price.replaceAll(',', '')) : null;
}

/**
 * The entry fee, only while we know teams can sign up. Google wants to hear whether there's room and since
 * when, and we won't guess. A host we saw open after its own deadline is taking late teams, so that day no
 * longer says when it closes.
 */
function entryOffer(t: { fee: string | null; deadline: string | null; openSince?: string }, url: string) {
  const price = lowestFee(t.fee);
  const opened = t.openSince;
  const closes = opened && t.deadline && t.deadline >= opened ? t.deadline : null;
  if (price === null || !opened || opened > today() || (closes && closes < today())) return null;
  return {
    '@type': 'Offer',
    price,
    priceCurrency: 'USD',
    url,
    availability: 'https://schema.org/InStock',
    validFrom: opened,
    ...(closes && { validThrough: closes }),
  };
}

export function tournamentEvent(t: {
  id: string;
  name: string;
  host: string | null;
  starts: string;
  ends: string;
  ages: string[] | null;
  gender: string | null;
  place: string | null;
  region: string;
  fee: string | null;
  deadline: string | null;
  openSince?: string;
  note: string | null;
  url: string | null;
  coachId?: string;
}) {
  const url = `${SITE_URL}/tournaments/${t.id}`;
  const hostUrl = t.coachId ? `${SITE_URL}/coaches/${t.coachId}` : t.url;
  const offers = entryOffer(t, t.url ?? url);
  const who = whoFor(t);
  return {
    ...event,
    name: withYear(t),
    description: t.note ?? `${withYear(t)}, a youth soccer tournament in ${t.region}.`,
    startDate: t.starts,
    endDate: t.ends,
    url,
    image: `${url}/opengraph-image`,
    location: place(t.place ?? `${t.region}, Southern California`),
    ...(t.host && { organizer: { '@type': 'SportsOrganization', name: t.host, ...(hostUrl && { url: hostUrl }) } }),
    performer: { '@type': 'SportsTeam', name: who ? `Youth soccer teams, ${who}` : 'Youth soccer teams' },
    ...(offers && { offers }),
  };
}
