import { listingPath, listingTitle, sessionDate, type Listing, type Session } from './listings';
import { SITE_NAME, SITE_URL } from './site';

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: `${SITE_URL}${item.path}`,
  })),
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
            organizer: { '@type': 'SportsOrganization', name: listing.club, url: new URL(listing.url).origin },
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
  return {
    ...event,
    name: post.title,
    description: post.description,
    startDate: post.date.toISOString(),
    url: `${SITE_URL}/posts/${post.id}`,
    image: `${SITE_URL}/posts/${post.id}/opengraph-image`,
    location: place(post.location),
    organizer: {
      '@type': 'SportsOrganization',
      name: post.club || SITE_NAME,
      url: `${SITE_URL}/coaches/${post.coachUserId}`,
    },
  };
}

export function tournamentEvent(t: {
  id: string;
  name: string;
  host: string | null;
  starts: string;
  ends: string;
  place: string | null;
  region: string;
  note: string | null;
}) {
  const url = `${SITE_URL}/tournaments/${t.id}`;
  return {
    ...event,
    name: t.name,
    description: t.note ?? `${t.name}, a youth soccer tournament in ${t.region}.`,
    startDate: t.starts,
    endDate: t.ends,
    url,
    location: place(t.place ?? `${t.region}, Southern California`),
    ...(t.host && { organizer: { '@type': 'SportsOrganization', name: t.host } }),
  };
}
