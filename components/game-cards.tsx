import { DateTile, Row } from './cards';
import { formatTime, joinParts, scrimmageTitle, timeRange } from '@/lib/format';
import type { Game, OwnScrimmage, ScrimmageCard } from '@/lib/games';

const plain = 'chip bg-socal-mist text-socal-ink';
const strong = 'chip bg-socal-night text-white';
const bib = 'chip bg-socal-bib text-socal-ink';

export const isOn = (game: Pick<Game, 'startsAt' | 'cancelledAt'>) => !game.cancelledAt && game.startsAt <= new Date();

/** "3 more needed", "Full" or "5 going" */
export function headcount(game: Pick<Game, 'needed' | '_count'>) {
  const going = game._count.going;
  if (!game.needed) return going > 0 ? `${going} going` : 'Anyone can come';
  return going >= game.needed ? 'Full' : `${game.needed - going} more needed`;
}

export function GameRow({ game, viewerId, as }: { game: Game; viewerId?: string; as?: 'h2' | 'h3' }) {
  const on = isOn(game);
  return (
    <Row
      as={as}
      href={`/pickup/${game.id}`}
      lead={
        on ? (
          <span className="block w-[3.75rem] shrink-0 leading-tight sm:w-[4.5rem]">
            <span className="block font-display text-[1.375rem] font-extrabold tracking-[-0.03em] text-socal-turfdeep sm:text-[1.625rem]">
              On now
            </span>
          </span>
        ) : (
          <DateTile date={game.startsAt} />
        )
      }
      title={game.place ?? `Pickup in ${game.city}`}
      line={`${game.ages}, ${game.level.toLowerCase()}`}
      chips={
        <>
          {game.cancelledAt ? (
            <span className="chip bg-socal-red text-white">Cancelled</span>
          ) : (
            <span className={game.needed && game._count.going < game.needed ? bib : plain}>{headcount(game)}</span>
          )}
          {game.hostId === viewerId ? (
            <span className={strong}>Your game</span>
          ) : (
            game.joined && <span className={strong}>You’re in</span>
          )}
        </>
      }
      time={on ? `Until ${formatTime(game.endsAt)}` : timeRange(game.startsAt, game.endsAt)}
      place={joinParts(game.city, game.region).join(', ')}
    />
  );
}

export function ScrimmageRow({ scrimmage }: { scrimmage: ScrimmageCard }) {
  return (
    <Row
      href={`/scrimmages/${scrimmage.id}`}
      lead={<DateTile date={scrimmage.date} empty="Any date" />}
      title={scrimmageTitle(scrimmage)}
      line={joinParts(scrimmage.coach.club, scrimmage.coach.teamName).join(', ') || undefined}
      chips={<span className={scrimmage.hasField ? bib : plain}>{scrimmage.hasField ? 'Has a field' : 'Needs a field'}</span>}
      time={scrimmage.date ? formatTime(scrimmage.date) : 'Flexible on the date'}
      place={joinParts(scrimmage.place, scrimmage.region).join(', ')}
    />
  );
}

/** Where a coach's own scrimmage stands. `waiting` means another team needs an answer. */
export function ownScrimmageState(scrimmage: OwnScrimmage, coachId: string) {
  const asks = scrimmage._count.asks;
  if (scrimmage.opponentId) return { text: 'Confirmed', tone: 'chip bg-socal-turfdeep text-white', waiting: false };
  if (scrimmage.coachId !== coachId) return { text: 'You asked to play', tone: plain, waiting: false };
  if (asks > 0) return { text: `${asks} ${asks === 1 ? 'team wants' : 'teams want'} to play`, tone: bib, waiting: true };
  return { text: 'Nobody has asked yet', tone: plain, waiting: false };
}

/** A coach's own line: whose move it is matters more than the field. */
export function OwnScrimmageRow({ scrimmage, coachId }: { scrimmage: OwnScrimmage; coachId: string }) {
  const mine = scrimmage.coachId === coachId;
  const other = mine ? scrimmage.opponent : scrimmage.coach;
  const state = ownScrimmageState(scrimmage, coachId);
  return (
    <Row
      as="h3"
      href={`/scrimmages/${scrimmage.id}`}
      lead={<DateTile date={scrimmage.date} empty="Any date" />}
      title={scrimmageTitle(scrimmage)}
      line={
        other
          ? `${mine ? 'Against' : 'Posted by'} ${joinParts(other.club, other.teamName).join(', ') || 'a coach here'}`
          : 'Posted by you'
      }
      chips={<span className={state.tone}>{state.text}</span>}
      time={scrimmage.date ? formatTime(scrimmage.date) : 'Flexible on the date'}
      place={joinParts(scrimmage.place, scrimmage.region).join(', ')}
    />
  );
}
