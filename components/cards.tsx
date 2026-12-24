import Link from 'next/link';
import Crest from './Crest';
import Shirt, { HOME_KIT, KEEPER_KIT } from './Shirt';
import {
  formatDate,
  formatMonth,
  formatTime,
  formatWeekday,
  fullName,
  joinParts,
  sceneUrl,
  thumb,
} from '@/lib/format';
import { positionNumber, regionByName } from '@/lib/options';
import {
  listingPath,
  listingTitle,
  nextSession,
  sessionDate,
  sourceName,
  upcomingSessions,
  type Listing,
} from '@/lib/listings';
import type { CoachCard as Coach, PlayerCard as Player, PostCard as Post, Spot } from '@/lib/queries';

/** Bib yellow marks an open spot on a team, the same as on the homepage field. */
export function PostType({ type }: { type: string }) {
  return type === 'GUEST_PLAYER' ? (
    <span className="chip bg-socal-bib text-socal-ink">Guest player needed</span>
  ) : (
    <span className="chip bg-socal-blue text-white">Tryout</span>
  );
}

/** A tear-off calendar page. The note replaces the weekday. */
export function DateTile({ date, note, className = '' }: { date: Date | null; note?: string; className?: string }) {
  const box = `w-[4.25rem] shrink-0 overflow-hidden rounded-xl bg-white text-center text-socal-ink shadow-card ring-1 ring-socal-ink/5 ${className}`;
  if (!date) {
    return (
      <div className={box}>
        <span className="block bg-socal-night py-1 text-xs font-semibold text-white">Date</span>
        <span className="block px-1 py-2.5 font-display text-xl font-extrabold leading-none">Ask coach</span>
      </div>
    );
  }
  return (
    <time dateTime={date.toISOString()} className={`block ${box}`}>
      <span className="block bg-socal-night py-1 text-xs font-semibold text-white">{formatMonth(date)}</span>
      <span className="block pt-1.5 font-display text-[2.375rem] font-extrabold leading-[0.85]">{formatDate(date)}</span>
      <span className="block pb-1.5 pt-1 text-xs font-semibold text-socal-slate">{note ?? formatWeekday(date)}</span>
    </time>
  );
}

const ICONS = {
  clock: 'M10 5.5V10l3 2M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  pin: 'M10 17.5s5.5-4.6 5.5-9a5.5 5.5 0 0 0-11 0c0 4.4 5.5 9 5.5 9Zm0-7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
};

export function IconLine({ icon, children }: { icon: keyof typeof ICONS; children: React.ReactNode }) {
  return (
    <span className="flex gap-2 leading-snug text-socal-slate">
      <svg viewBox="0 0 20 20" className="mt-[0.1875rem] h-4 w-4 shrink-0 text-socal-blue" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICONS[icon]} />
      </svg>
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    </span>
  );
}

function Scene({ region, date, className }: { region?: string | null; date?: Date | null; className: string }) {
  const src = sceneUrl(regionByName(region)?.slug, date);
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-bottom transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <span className="sky absolute inset-0">
          <img src="/scenes/evening.svg" alt="" loading="lazy" className="absolute inset-x-0 bottom-0 h-3/4 w-full object-cover object-bottom" />
        </span>
      )}
    </span>
  );
}

function SpotFrame({
  href,
  type,
  level,
  region,
  date,
  dateNote,
  title,
  club,
  time,
  place,
  source,
  as: Title = 'h2',
}: {
  href: string;
  type: string;
  level?: string | null;
  region?: string | null;
  date: Date | null;
  dateNote?: string;
  title: string;
  club?: string | null;
  time?: string | null;
  place: string;
  source?: string;
  as?: 'h2' | 'h3';
}) {
  return (
    <Link href={href} className="card group flex h-full flex-col">
      <span className="relative block">
        <Scene region={region} date={date} className="h-40" />
        <span className="absolute left-4 top-4">
          <PostType type={type} />
        </span>
        {level && <span className="chip absolute right-4 top-4 bg-socal-night/85 text-white">{level}</span>}
        <DateTile date={date} note={dateNote} className="absolute -bottom-7 left-4" />
        {source && (
          <span className="absolute -bottom-6 right-5 text-sm text-socal-slate">From {source}</span>
        )}
      </span>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-10">
        <Title className="text-subheading [overflow-wrap:anywhere] group-hover:text-socal-blue">{title}</Title>
        {club && <span className="mt-1.5 font-semibold">{club}</span>}
        <span className="mt-auto space-y-1.5 pt-4">
          {time && <IconLine icon="clock">{time}</IconLine>}
          <IconLine icon="pin">{place}</IconLine>
        </span>
      </div>
    </Link>
  );
}

type PostData = Pick<Post, 'id' | 'type' | 'title' | 'date' | 'location' | 'region'> & {
  coach: Pick<Post['coach'], 'club' | 'level'>;
};

export function PostCard({ post, as }: { post: PostData; as?: 'h2' | 'h3' }) {
  return (
    <SpotFrame
      href={`/posts/${post.id}`}
      type={post.type}
      level={post.coach.level}
      region={post.region}
      date={post.date}
      title={post.title}
      club={post.coach.club}
      time={post.date && formatTime(post.date)}
      place={joinParts(post.location, post.region).join(', ') || 'Ask the coach where'}
      as={as}
    />
  );
}

/** "Mon" for a set date, otherwise what the club did say about it. */
export const dateNote = (listing: Listing) =>
  listing.starts === 'on' ? undefined : listing.starts === 'week' ? 'Week of' : 'Starts';

export function ListingCard({ listing, as }: { listing: Listing; as?: 'h2' | 'h3' }) {
  const next = nextSession(listing);
  const more = upcomingSessions(listing).length - 1;
  const date = sessionDate(next);
  return (
    <SpotFrame
      href={listingPath(listing)}
      type="TRYOUT"
      level={listing.levels.join(', ')}
      region={listing.region}
      date={date}
      dateNote={dateNote(listing)}
      title={listingTitle(listing)}
      club={listing.club}
      time={joinParts(next.start ? formatTime(date) : 'Time not posted yet', more > 0 ? `${more} more ${more === 1 ? 'date' : 'dates'}` : null).join(', ')}
      place={next.place ?? `${listing.region}, field not posted yet`}
      source={sourceName(listing)}
      as={as}
    />
  );
}

export function SpotCard({ spot, as }: { spot: Spot; as?: 'h2' | 'h3' }) {
  return spot.kind === 'post' ? <PostCard post={spot} as={as} /> : <ListingCard listing={spot} as={as} />;
}

/** The shirt a player would wear: their region's colors and their position's number. */
export function PlayerShirt({ player, className }: { player: Pick<Player, 'position' | 'region'>; className?: string }) {
  const number = positionNumber(player.position);
  const kit = number === 1 ? KEEPER_KIT : regionByName(player.region)?.kit ?? HOME_KIT;
  return <Shirt number={number} kit={kit} className={className} />;
}

export function PlayerCard({ player, linked, as: Title = 'h2' }: { player: Player; linked: boolean; as?: 'h2' | 'p' }) {
  const content = (
    <>
      <span className="turf relative block h-40">
        <span className="absolute inset-0 bg-gradient-to-b from-white/10 to-socal-night/30" />
        {player.ageGroup && <span className="chip absolute left-3 top-3 z-10 bg-white text-socal-ink">{player.ageGroup}</span>}
        {player.level && <span className="chip absolute right-3 top-3 z-10 bg-socal-night/85 text-white">{player.level}</span>}
        <span className="absolute bottom-3 left-1/2 aspect-[4/1] w-24 -translate-x-1/2 translate-y-1/3 rounded-[50%] bg-socal-night/40 blur-[3px]" />
        {player.photoUrl ? (
          <>
            <img
              src={thumb(player.photoUrl, 112)}
              alt=""
              loading="lazy"
              className="absolute bottom-4 left-1/2 h-28 w-28 -translate-x-1/2 rounded-full border-4 border-white object-cover"
            />
            <PlayerShirt player={player} className="absolute bottom-2 left-1/2 h-12 w-12 translate-x-5" />
          </>
        ) : (
          <PlayerShirt
            player={player}
            className="absolute bottom-3 left-1/2 h-[6.75rem] w-[6.75rem] -translate-x-1/2 transition-transform duration-200 group-hover:-translate-y-1"
          />
        )}
      </span>
      <div className="block px-4 pb-4 pt-3.5">
        <Title className="truncate font-display text-subheading font-extrabold group-hover:text-socal-blue">
          {fullName(player, 'Player')}
        </Title>
        <span className="mt-0.5 block font-semibold">{player.position || 'Position not set'}</span>
        <span className="mt-0.5 block truncate text-socal-slate">{joinParts(player.team, player.region).join(', ') || 'SoCal'}</span>
      </div>
    </>
  );
  return linked ? (
    <Link href={`/players/${player.userId}`} className="card group block h-full">
      {content}
    </Link>
  ) : (
    <div className="card h-full">{content}</div>
  );
}

export function CoachCard({ coach, as: Title = 'h2' }: { coach: Coach; as?: 'h2' | 'h3' }) {
  return (
    <Link href={`/coaches/${coach.userId}`} className="card group flex h-full flex-col">
      <span className="relative block">
        <Scene region={coach.region} className="h-28" />
        {coach.level && <span className="chip absolute right-4 top-4 bg-socal-night/85 text-white">{coach.level}</span>}
        <span className="absolute -bottom-8 left-5">
          {coach.photoUrl ? (
            <img
              src={thumb(coach.photoUrl, 80)}
              alt=""
              loading="lazy"
              className="h-20 w-20 rounded-full border-4 border-white bg-socal-mist object-cover"
            />
          ) : (
            <Crest name={coach.club || fullName(coach, 'Coach')} region={coach.region} className="h-20 w-20" />
          )}
        </span>
      </span>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-11">
        <Title className="text-subheading [overflow-wrap:anywhere] group-hover:text-socal-blue">{fullName(coach, 'Coach')}</Title>
        <span className="mt-1.5 font-semibold">{joinParts(coach.club, coach.teamName).join(', ') || 'Club not set'}</span>
        <span className="mt-auto pt-4">
          <IconLine icon="pin">{coach.region || 'Southern California'}</IconLine>
        </span>
      </div>
    </Link>
  );
}

export const POST_GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';
export const PLAYER_GRID = 'grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4';
