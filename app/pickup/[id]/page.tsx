import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ActionButton from '@/components/ActionButton';
import Banner from '@/components/Banner';
import KeepFresh from '@/components/KeepFresh';
import ForChild from '@/components/ForChild';
import MessageButton from '@/components/MessageButton';
import Notice from '@/components/Notice';
import ShareButton from '@/components/ShareButton';
import VerifyNotice from '@/components/VerifyNotice';
import WaitingNotice from '@/components/WaitingNotice';
import { DateTile } from '@/components/cards';
import { headcount, isOn } from '@/components/game-cards';
import { Breadcrumbs } from '@/components/list-parts';
import { formatDayTime, formatFullDay, fullName, joinParts, mapUrl, shortName, timeRange } from '@/lib/format';
import { getGame, getGameForMember, type GamePerson } from '@/lib/games';
import { openGraph } from '@/lib/metadata';
import { regionByName } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { getSession, isMember, seesPlayers } from '@/lib/session';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = await getGame((await params).id);
  if (!game) notFound();
  const title = `Pickup soccer in ${game.city}`;
  const description = `${formatDayTime(game.startsAt)} in ${game.city}. ${game.ages}, ${game.level.toLowerCase()}.`;
  return {
    title,
    description,
    openGraph: openGraph({ title, description, url: `/pickup/${game.id}` }),
    // Over in a few hours, so never worth indexing.
    robots: { index: false, follow: true },
  };
}

/** Coaches go by their full name here, players by first name and initial. */
function Person({ person }: { person: GamePerson }) {
  const profile = person.coachProfile ?? person.playerProfile;
  if (!profile?.isPublic) return <>A player</>;
  const name = person.coachProfile ? fullName(profile, 'Coach') : shortName(profile);
  if (!person.emailVerified) return <>{name}</>;
  return (
    <Link href={`/${person.coachProfile ? 'coaches' : 'players'}/${person.id}`} className="link">
      {name}
    </Link>
  );
}

const box = 'rounded-xl bg-socal-mist p-4';
const wide = `${box} col-span-2 sm:col-span-1`;
const value = 'mt-0.5 text-lg font-semibold leading-snug [overflow-wrap:anywhere]';

export default async function PickupGamePage({ params }: Props) {
  const session = await getSession();
  const member = isMember(session);
  const sees = seesPlayers(session);
  const game = await getGame((await params).id);
  if (!game) notFound();
  const more = sees ? await getGameForMember(game.id) : null;
  const viewerId = session?.user.id;
  const region = regionByName(game.region);
  const url = `/api/pickup/${game.id}`;

  const kids = session?.user.children;
  const child = kids?.find((c) => c.id === viewerId)?.name;
  const isHost = game.hostId === viewerId;
  const joined = !!more?.going.some(({ user }) => user.id === viewerId);
  const over = game.endsAt <= new Date();
  const closed = over || !!game.cancelledAt;
  const full = !!game.needed && game._count.going >= game.needed;
  const on = isOn(game) && !over;
  const cancel = (
    <ActionButton
      url={url}
      method="DELETE"
      label="Cancel game"
      busyLabel="Cancelling"
      ask="Cancel this game? It will show as cancelled, and we’ll message players who are in."
      className="btn w-full border border-socal-line text-socal-red hover:border-socal-red"
    />
  );
  const hostListed = !!(more?.host.coachProfile ?? more?.host.playerProfile)?.isPublic;

  return (
    <>
      <KeepFresh />
      <Banner photo={regionPhoto(region?.slug) ?? 'ball'} />
      <div className="page relative -mt-24 grid gap-6 pb-12 sm:-mt-28 lg:grid-cols-[1fr_21rem]">
        <article className="min-w-0 rounded-2xl bg-white p-5 shadow-card sm:p-9">
          <Breadcrumbs items={[{ name: 'Pickup games', href: '/pickup' }]} />
          <div className="mt-6" />
          {closed && (
            <div className="mb-6">
              <Notice tone={game.cancelledAt ? 'error' : 'info'}>
                {game.cancelledAt ? 'The host cancelled this game.' : 'This game is over.'}{' '}
                <Link href="/pickup" className="link">See other games</Link>
              </Notice>
            </div>
          )}
          <div className="flex items-start gap-5 sm:gap-7">
            <DateTile date={game.startsAt} className="sm:origin-top-left sm:scale-110" />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                {on && <span className="chip bg-socal-turfdeep text-white">On now</span>}
                {!closed && <span className="chip bg-socal-bib text-socal-ink">{headcount(game)}</span>}
              </div>
              <h1 className="mt-3 text-title [overflow-wrap:anywhere]">Pickup in {game.city}</h1>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
            <div className={wide}>
              <dt className="text-socal-slate">When</dt>
              <dd className={value}>
                <time dateTime={game.startsAt.toISOString()}>{formatFullDay(game.startsAt)}</time>
                <span className="block">{timeRange(game.startsAt, game.endsAt)}</span>
              </dd>
            </div>
            <div className={wide}>
              <dt className="text-socal-slate">Where</dt>
              <dd className={value}>
                {more ? (
                  <>
                    {more.place}, {game.city}
                    <a
                      className="link ml-2 whitespace-nowrap text-base"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={mapUrl(`${more.place}, ${game.city}`)}
                    >
                      Map
                    </a>
                  </>
                ) : (
                  <>
                    {joinParts(game.city, game.region).join(', ')}
                    <span className="mt-1 block text-base font-normal">Members see which field.</span>
                  </>
                )}
              </dd>
            </div>
            <div className={box}>
              <dt className="text-socal-slate">Ages</dt>
              <dd className={value}>{game.ages}</dd>
            </div>
            <div className={box}>
              <dt className="text-socal-slate">Level</dt>
              <dd className={value}>{game.level}</dd>
            </div>
          </dl>

          {more?.note && (
            <p className="mt-8 max-w-[65ch] whitespace-pre-line text-lg [overflow-wrap:anywhere]">{more.note}</p>
          )}

          {more && (
            <section className="mt-10">
              <h2 className="text-heading">Who’s in</h2>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-lg">
                <li>
                  <Person person={more.host} /> <span className="text-socal-slate">(host)</span>
                </li>
                {more.going.map(({ user }) => (
                  <li key={user.id}>
                    <Person person={user} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside className="space-y-4 self-start rounded-2xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
          {sees && !closed && <ForChild kids={kids} current={viewerId} />}
          {!session ? (
            <>
              <p className="pb-1 text-lg font-semibold leading-snug">Sign in to see the field and say you’re in.</p>
              <Link href={`/auth/signin?next=/pickup/${game.id}`} className="btn-primary w-full">
                Sign in
              </Link>
              <Link href="/auth/signup" className="btn-outline w-full">
                Sign up free
              </Link>
            </>
          ) : !member ? (
            <VerifyNotice>Verify your email to see the field and join.</VerifyNotice>
          ) : !sees ? (
            <>
              <WaitingNotice>That includes which field this is on, and joining it.</WaitingNotice>
              {isHost && !closed && cancel}
            </>
          ) : isHost ? (
            closed ? (
              <Link href="/pickup/create" className="btn-primary w-full">
                Post another game
              </Link>
            ) : (
              <>
                <p className="pb-1 text-lg font-semibold leading-snug">This is your game.</p>
                <Link href={`/pickup/${game.id}/edit`} className="btn-primary w-full">
                  Edit game
                </Link>
                {cancel}
              </>
            )
          ) : (
            <>
              {!closed &&
                (joined ? (
                  <>
                    <Notice tone="success">{child ? `${child} is in.` : 'You’re in.'} See you out there.</Notice>
                    <ActionButton
                      url={`${url}/going`}
                      method="DELETE"
                      label={child ? `${child} can’t make it` : 'I can’t make it'}
                      busyLabel="Saving"
                      className="btn-outline w-full"
                    />
                  </>
                ) : full ? (
                  <Notice>This game is full. Check back in case someone drops out.</Notice>
                ) : (
                  <>
                    <ActionButton url={`${url}/going`} label={child ? `${child} is in` : 'I’m in'} busyLabel="Saving" />
                    <p className="text-socal-slate">Don’t know this group yet? {child ? 'Go along and stay for the game.' : 'Bring a friend or a parent.'}</p>
                  </>
                ))}
              {hostListed && <MessageButton userId={game.hostId} label="Message the host" className="btn-outline w-full" />}
            </>
          )}
          {!closed && <ShareButton title={`Pickup soccer in ${game.city}`} />}
        </aside>
      </div>
    </>
  );
}
