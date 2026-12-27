import 'server-only';
import { listGames } from './games';
import { regionByName, SIDES } from './options';
import { regionPhoto, type PhotoId } from './photos';
import { listSpots, type Filters, type OwnPlayer } from './queries';
import { listTournaments } from './tournaments';
import { fromGame, fromSpot, fromTournament, type Kind, type OnItem } from './whats-on';

export type Poster = OnItem & {
  photo: PhotoId;
  /** It's for their age and their area. */
  fits: boolean;
};
export type PosterTab = 'all' | Kind;
export type Wall = {
  posters: Record<PosterTab, Poster[]>;
  totals: Record<Kind, number>;
  /** Said above the tryouts when none are for their age and area. */
  note?: string;
};

type Found = OnItem & { at: number; region: string | null; fits: boolean };

const SHOWN = 8;

const PHOTOS_FOR: Record<Kind, PhotoId[]> = {
  pickup: ['cleats', 'ball', 'sit', 'corner', 'net', 'drone'],
  tryout: ['corner', 'drone', 'net', 'sit', 'cleats', 'ball', 'field'],
  tournament: ['lineup', 'hero', 'field', 'drone', 'corner', 'net'],
};
const ANY: PhotoId[] = ['lineup', 'hero', 'cleats', 'net', 'corner', 'drone', 'sit', 'field', 'ball'];

/** A different photo for each poster on the wall: where it is if that's not up yet, or else something from the game. */
function hang(items: Found[]): Poster[] {
  const used = new Set<PhotoId>();
  return items.map(({ at: _at, region, ...item }) => {
    const place = regionPhoto(regionByName(region)?.slug);
    const choices = [...(place ? [place] : []), ...PHOTOS_FOR[item.kind], ...ANY];
    const photo = choices.find((id) => !used.has(id)) ?? choices[0];
    used.add(photo);
    return { ...item, photo };
  });
}

/** Goes through searches from closest to widest until there's enough, without repeating anything. */
async function closestFirst<T extends { id: string }>(searches: Filters[], find: (f: Filters) => Promise<{ items: T[]; total: number }>) {
  const items: (T & { rank: number })[] = [];
  let first = 0;
  for (const [rank, filters] of searches.entries()) {
    const found = await find(filters);
    if (rank === 0) first = found.total;
    items.push(...found.items.filter((item) => !items.some((i) => i.id === item.id)).map((item) => ({ ...item, rank })));
    if (items.length >= SHOWN) break;
  }
  return { items: items.slice(0, SHOWN), first };
}

const soonest = (a: Found, b: Found) => Number(b.fits) - Number(a.fits) || a.at - b.at;

/** What's coming up, as posters: the ones for this member's age and area first. `skip` is what they're already going to. */
export async function getWall({
  viewer,
  sees,
  region: profileRegion,
  player,
  skip,
}: {
  viewer: { id: string };
  sees: boolean;
  region?: string;
  player: OwnPlayer | null;
  skip: Set<string>;
}): Promise<Wall> {
  const region = profileRegion;
  const ageGroup = player?.ageGroup || undefined;
  const suits = SIDES.find((side) => side === player?.gender);
  const both = !!region && !!ageGroup;
  const searches: Filters[] = [
    ...(both ? [{ ageGroup, region }] : []),
    ...(region ? [{ region }] : []),
    ...(ageGroup ? [{ ageGroup }] : []),
    {},
  ];
  // A tryout for the wrong age is no use, so those look for the age anywhere before every age nearby.
  const tryoutSearches: Filters[] = both ? [{ ageGroup, region }, { ageGroup }, { region }, {}] : searches;

  const [tryouts, games, tournaments, allTryouts, allGames, allTournaments] = await Promise.all([
    closestFirst(tryoutSearches, (f) => listSpots({ ...f, suits }, SHOWN)),
    closestFirst(searches, (f) => listGames(f, sees ? viewer : null)),
    closestFirst(searches, listTournaments),
    listSpots({}, 1),
    listGames({}, null),
    listTournaments({}),
  ]);
  const mark = (rank: number) => both && rank === 0;
  const lists: Record<Kind, Found[]> = {
    tryout: tryouts.items.filter((s) => !skip.has(s.id)).map((s) => ({ ...fromSpot(s), region: s.region, fits: mark(s.rank) })),
    pickup: games.items.filter((g) => !g.cancelledAt && !skip.has(g.id)).map((g) => ({ ...fromGame(g), region: g.region, fits: mark(g.rank) })),
    tournament: tournaments.items.filter((t) => !skip.has(t.id)).map((t) => ({ ...fromTournament(t), region: t.region, fits: mark(t.rank) })),
  };
  // One place on the wall is for posting something of your own.
  const room = SHOWN - 1;
  const some = [...lists.pickup.slice(0, 2), ...lists.tournament.slice(0, player ? 2 : 4)];
  const all = [...some, ...lists.tryout.slice(0, room - some.length)].sort(soonest);

  const wanted = [ageGroup && [ageGroup, suits?.toLowerCase()].filter(Boolean).join(' '), region].filter(Boolean).join(' in ');
  return {
    posters: {
      all: hang(all),
      pickup: hang(lists.pickup.slice(0, room)),
      tryout: hang(lists.tryout),
      tournament: hang(lists.tournament),
    },
    totals: { pickup: allGames.total, tryout: allTryouts.total, tournament: allTournaments.total },
    ...(both && !tryouts.first && { note: `Nothing listed for ${wanted} yet. These are the closest.` }),
  };
}
