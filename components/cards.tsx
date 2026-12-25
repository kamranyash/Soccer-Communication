import Link from 'next/link';
import Crest from './Crest';
import Shirt, { HOME_KIT, KEEPER_KIT } from './Shirt';
import { formatDate, formatMonth, formatTime, formatWeekday, fullName, joinParts, thumb } from '@/lib/format';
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
import { latestRecord } from '@/lib/record';
import type { CoachCard as Coach, PlayerCard as Player, PostCard as Post, Spot } from '@/lib/queries';

/** Bib yellow marks an open spot on a team, the same as on the homepage field. */
export function PostType({ type }: { type: string }) {
  return type === 'GUEST_PLAYER' ? (
    <span className="chip bg-socal-bib text-socal-ink">Guest player needed</span>
  ) : (
    <span className="chip bg-socal-blue text-white">Tryout</span>
  );
}

/** The day, as big as the title next to it. The note replaces the weekday. */
export function DateTile({
  date,
  note,
  empty = 'Ask coach for date',
  className = '',
}: {
  date: Date | null;
  note?: string;
  empty?: string;
  className?: string;
}) {
  if (!date) {
    return <span className={`block w-[3.75rem] shrink-0 sm:w-[4.5rem] font-semibold leading-tight ${className}`}>{empty}</span>;
  }
  return (
    <time dateTime={date.toISOString()} className={`block w-[3.75rem] shrink-0 sm:w-[4.5rem] leading-none ${className}`}>
      <span className="block text-sm font-semibold text-socal-slate">{note ?? formatWeekday(date)}</span>
      <span className="mt-1 block font-display text-[2.125rem] font-extrabold tracking-[-0.04em] sm:text-[2.5rem]">{formatDate(date)}</span>
      <span className="mt-1 block font-semibold">{formatMonth(date)}</span>
    </time>
  );
}

/** One line of a fixtures list: the day, what it is, then when and where. */
export function Row({
  href,
  lead,
  title,
  line,
  chips,
  time,
  place,
  note,
  as: Title = 'h2',
}: {
  href: string;
  lead: React.ReactNode;
  title: string;
  line?: string;
  chips?: React.ReactNode;
  time?: string | null;
  place: string;
  /** Hidden on phones. */
  note?: string;
  as?: 'h2' | 'h3';
}) {
  return (
    <Link href={href} className="group -mx-3 flex gap-4 rounded-md px-3 py-3.5 hover:bg-socal-mist sm:gap-6 sm:py-5">
      {lead}
      <div className="grid min-w-0 flex-1 gap-x-8 gap-y-1.5 md:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0">
          <Title className="text-subheading [overflow-wrap:anywhere] group-hover:text-socal-blue group-hover:underline group-hover:underline-offset-4">
            {title}
          </Title>
          {line && <p className="mt-1 font-medium leading-snug">{line}</p>}
          {chips && <span className="mt-2 flex flex-wrap gap-2">{chips}</span>}
        </div>
        <div className="min-w-0 leading-snug text-socal-slate [overflow-wrap:anywhere]">
          <p>
            {time && (
              <span className="sm:block">
                {time}
                <span className="sm:hidden">, </span>
              </span>
            )}
            {place}
          </p>
          {note && <p className="mt-1 hidden text-sm md:block">{note}</p>}
        </div>
      </div>
    </Link>
  );
}

type PostData = Pick<Post, 'id' | 'type' | 'title' | 'date' | 'location' | 'region'> & {
  coach: Pick<Post['coach'], 'club' | 'level'>;
};

export function PostCard({ post, as }: { post: PostData; as?: 'h2' | 'h3' }) {
  return (
    <Row
      href={`/posts/${post.id}`}
      lead={<DateTile date={post.date} />}
      title={post.title}
      line={joinParts(post.coach.club, post.coach.level).join(', ')}
      chips={post.type === 'GUEST_PLAYER' && <PostType type={post.type} />}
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
    <Row
      href={listingPath(listing)}
      lead={<DateTile date={date} note={dateNote(listing)} />}
      title={listingTitle(listing)}
      line={joinParts(listing.club, ...listing.levels).join(', ')}
      time={joinParts(next.start ? formatTime(date) : 'Time not posted yet', more > 0 ? `${more} more ${more === 1 ? 'date' : 'dates'}` : null).join(', ')}
      place={next.place ?? `${listing.region}, field not posted yet`}
      note={`From ${sourceName(listing)}`}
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
      <span className="turf relative block w-20 shrink-0 sm:h-40 sm:w-auto">
        {player.ageGroup && <span className="chip absolute left-3 top-3 z-10 hidden bg-white text-socal-ink sm:inline-flex">{player.ageGroup}</span>}
        {player.level && <span className="chip absolute right-3 top-3 z-10 hidden bg-socal-night text-white sm:inline-flex">{player.level}</span>}
        {player.photoUrl ? (
          <img
            src={thumb(player.photoUrl, 112)}
            alt=""
            loading="lazy"
            className="absolute inset-0 m-auto h-14 w-14 rounded-full border-2 border-white object-cover sm:h-28 sm:w-28 sm:border-4"
          />
        ) : (
          <PlayerShirt player={player} className="absolute inset-0 m-auto h-16 w-16 sm:top-4 sm:h-28 sm:w-28" />
        )}
      </span>
      <div className="min-w-0 px-4 py-3 leading-snug sm:pb-4">
        <Title className="font-display text-subheading font-extrabold [overflow-wrap:anywhere] group-hover:text-socal-blue">
          {fullName(player, 'Player')}
        </Title>
        <span className="mt-0.5 block font-semibold">
          {player.position || 'Position not set'}
          <span className="font-normal sm:hidden">{joinParts(player.ageGroup, player.level).map((part) => `, ${part}`)}</span>
        </span>
        <span className="mt-0.5 block text-socal-slate">{joinParts(player.team, player.region).join(', ') || 'SoCal'}</span>
      </div>
    </>
  );
  return linked ? (
    <Link href={`/players/${player.userId}`} className="card group flex h-full sm:block">
      {content}
    </Link>
  ) : (
    <div className="card flex h-full sm:block">{content}</div>
  );
}

export function CoachCard({ coach, as: Title = 'h2' }: { coach: Coach; as?: 'h2' | 'h3' }) {
  const record = latestRecord(coach.record);
  return (
    <Link href={`/coaches/${coach.userId}`} className="card group flex h-full items-start gap-4 p-5">
      {coach.photoUrl ? (
        <img src={thumb(coach.photoUrl, 72)} alt="" loading="lazy" className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-md bg-socal-mist object-cover" />
      ) : (
        <Crest name={coach.club || fullName(coach, 'Coach')} region={coach.region} className="h-[4.5rem] w-[4.5rem] shrink-0" />
      )}
      <div className="min-w-0">
        <Title className="text-subheading [overflow-wrap:anywhere] group-hover:text-socal-blue">{fullName(coach, 'Coach')}</Title>
        <p className="mt-1 font-medium leading-snug">{joinParts(coach.club, coach.teamName).join(', ') || 'Club not set'}</p>
        <p className="mt-1 leading-snug text-socal-slate">{joinParts(coach.level, coach.region || 'Southern California').join(', ')}</p>
        {record && <p className="mt-1 font-semibold leading-snug">{record}</p>}
      </div>
    </Link>
  );
}

/** Tryouts and guest spots read like a fixtures list: one to a line, dates down the left. */
export const POST_LIST = 'divide-y divide-socal-line border-y border-socal-line';
export const COACH_GRID = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';
export const PLAYER_GRID = 'grid gap-2.5 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4';
