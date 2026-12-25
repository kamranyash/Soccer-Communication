import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ActionButton from '@/components/ActionButton';
import AskToPlay from '@/components/AskToPlay';
import Banner from '@/components/Banner';
import CoachesOnly from '@/components/CoachesOnly';
import Crest from '@/components/Crest';
import Disc from '@/components/Disc';
import MessageButton from '@/components/MessageButton';
import Notice from '@/components/Notice';
import ShareButton from '@/components/ShareButton';
import VerifyNotice from '@/components/VerifyNotice';
import { DateTile } from '@/components/cards';
import { Breadcrumbs } from '@/components/list-parts';
import { formatDay, formatDayTime, fullName, isPast, joinParts, mapUrl, scrimmageTitle } from '@/lib/format';
import { getScrimmage } from '@/lib/games';
import { openGraph } from '@/lib/metadata';
import { regionByName } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { getOwnCoach, type CoachCard } from '@/lib/queries';
import { latestRecord } from '@/lib/record';
import { getSession, isMember } from '@/lib/session';

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  const session = await getSession();
  if (session?.user.role !== 'COACH') return { session, scrimmage: null, coach: false };
  const coach = isMember(session);
  const scrimmage = await getScrimmage(id, session.user.id, coach);
  if (!scrimmage) notFound();
  return { scrimmage, session, coach };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { scrimmage } = await load((await params).id);
  if (!scrimmage) return { title: 'Scrimmages are for coaches', robots: { index: false, follow: true } };
  const title = `${scrimmageTitle(scrimmage)} scrimmage`;
  const description = joinParts(
    scrimmage.coach.club,
    scrimmage.region,
    scrimmage.date ? formatDay(scrimmage.date) : 'Flexible on the date',
    scrimmage.hasField ? 'Has a field' : 'Needs a field'
  ).join(', ');
  return {
    title,
    description,
    openGraph: openGraph({ title, description, url: `/scrimmages/${scrimmage.id}` }),
    robots: { index: false, follow: true },
  };
}

function Team({ coach, region }: { coach: CoachCard; region?: string | null }) {
  const record = latestRecord(coach.record);
  return (
    <Link href={`/coaches/${coach.userId}`} className="group flex items-center gap-4">
      {coach.photoUrl ? (
        <Disc photoUrl={coach.photoUrl} />
      ) : (
        <Crest name={coach.club || fullName(coach, 'Coach')} region={coach.region ?? region ?? null} className="h-16 w-16 shrink-0" />
      )}
      <span className="min-w-0">
        <span className="block text-lg font-semibold leading-snug group-hover:text-socal-blue">{fullName(coach, 'Coach')}</span>
        <span className="block text-socal-slate">{joinParts(coach.club, coach.teamName, coach.level).join(', ')}</span>
        {record && <span className="block font-semibold">{record}</span>}
      </span>
    </Link>
  );
}

const box = 'rounded-xl bg-socal-mist p-4';
const value = 'mt-0.5 text-lg font-semibold leading-snug [overflow-wrap:anywhere]';
const red = 'btn w-full border border-socal-line text-socal-red hover:border-socal-red';

export default async function ScrimmagePage({ params }: Props) {
  const { id } = await params;
  const { scrimmage, session, coach } = await load(id);
  if (!scrimmage) return <CoachesOnly next={`/scrimmages/${id}`} isPlayer={session?.user.role === 'PLAYER'} />;
  const { isOwner, isOpponent, asked, opponentId } = scrimmage;
  const url = `/api/scrimmages/${scrimmage.id}`;
  const region = regionByName(scrimmage.region);
  const past = isPast(scrimmage.date);
  const confirmed = isOwner || isOpponent ? !!opponentId : false;
  const taken = !!opponentId && !confirmed;

  const canAsk = coach && !isOwner && !asked && !opponentId && !past;
  const me = canAsk ? await getOwnCoach(session.user.id) : null;
  const team = joinParts(me?.club, me?.teamName, me?.level).join(', ');
  const draft = `Hi${scrimmage.coach.firstName ? ` ${scrimmage.coach.firstName}` : ''}, ${
    team ? `this is ${joinParts(me?.firstName, me?.lastName).join(' ') || 'a coach'} with ${team}. We’d` : 'we’d'
  } like to play your ${scrimmageTitle(scrimmage)} scrimmage${scrimmage.date ? ` on ${formatDay(scrimmage.date)}` : ''}. ${
    scrimmage.hasField ? 'Is the spot still open?' : 'We have a field we can offer. Does that work for you?'
  }`;

  return (
    <>
      <Banner photo={regionPhoto(region?.slug) ?? 'drone'} />
      <div className="page relative -mt-24 grid gap-6 pb-12 sm:-mt-28 lg:grid-cols-[1fr_21rem]">
        <article className="min-w-0 rounded-2xl bg-white p-5 shadow-card sm:p-9">
          <Breadcrumbs items={[{ name: 'Scrimmages', href: '/scrimmages' }]} />
          <div className="mt-6" />
          {past ? (
            <div className="mb-6">
              <Notice>
                This date has passed. <Link href="/scrimmages" className="link">See who wants to play next</Link>
              </Notice>
            </div>
          ) : (
            (confirmed || taken) && (
              <div className="mb-6">
                <Notice tone={confirmed ? 'success' : 'info'}>
                  {confirmed ? (
                    'Confirmed. Work out the rest in your messages.'
                  ) : (
                    <>
                      Another team got this one. <Link href="/scrimmages" className="link">See who else wants to play</Link>
                    </>
                  )}
                </Notice>
              </div>
            )
          )}
          <div className="flex items-start gap-5 sm:gap-7">
            <DateTile date={scrimmage.date} empty="Any date" className="sm:origin-top-left sm:scale-110" />
            <div className="min-w-0">
              <span className={`chip ${scrimmage.hasField ? 'bg-socal-bib text-socal-ink' : 'bg-socal-mist text-socal-ink'}`}>
                {scrimmage.hasField ? 'Has a field' : 'Needs a field'}
              </span>
              <h1 className="mt-3 text-title [overflow-wrap:anywhere]">{scrimmageTitle(scrimmage)}</h1>
            </div>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className={box}>
              <dt className="text-socal-slate">When</dt>
              <dd className={value}>
                {scrimmage.date ? (
                  <time dateTime={scrimmage.date.toISOString()}>{formatDayTime(scrimmage.date)}</time>
                ) : (
                  'Flexible on the date'
                )}
              </dd>
            </div>
            <div className={box}>
              <dt className="text-socal-slate">{scrimmage.hasField ? 'Where' : 'Can travel to'}</dt>
              <dd className={value}>
                {joinParts(scrimmage.place, scrimmage.region).join(', ')}
                {scrimmage.place && scrimmage.hasField && (
                  <a
                    className="link ml-2 whitespace-nowrap text-base"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={mapUrl(scrimmage.place)}
                  >
                    Map
                  </a>
                )}
                {!coach && <span className="mt-1 block text-base font-normal">Verified coaches see which field.</span>}
              </dd>
            </div>
          </dl>

          {scrimmage.note && (
            <p className="mt-8 max-w-[65ch] whitespace-pre-line text-lg [overflow-wrap:anywhere]">{scrimmage.note}</p>
          )}

          {isOwner && !opponentId && !past && (
            <section className="mt-10">
              <h2 className="text-heading">Teams that want to play</h2>
              {scrimmage.asks.length === 0 ? (
                <p className="mt-3 text-socal-slate">None yet. You get a message as soon as a coach asks.</p>
              ) : (
                <ul className="mt-4 divide-y divide-socal-line border-y border-socal-line">
                  {scrimmage.asks.map((ask) => (
                    <li key={ask.coachId} className="grid gap-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center">
                      <Team coach={ask.coach} />
                      <div className="grid grid-cols-2 items-start gap-3">
                        <MessageButton userId={ask.coachId} label="Message" className="btn-outline w-full" />
                        <ActionButton
                          url={`${url}/confirm`}
                          body={{ coachId: ask.coachId }}
                          label="Confirm"
                          busyLabel="Confirming"
                          ask={`Confirm ${ask.coach.club || fullName(ask.coach, 'this team')}? We’ll message them that it’s on.`}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </article>

        <aside className="space-y-4 self-start rounded-2xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
          {isOwner ? (
            <>
              {scrimmage.opponent && (
                <>
                  <h2 className="text-subheading">You’re playing</h2>
                  <Team coach={scrimmage.opponent} />
                  <MessageButton userId={scrimmage.opponent.userId} label="Message the coach" />
                </>
              )}
              {!past && (
                <Link href={`/scrimmages/${scrimmage.id}/edit`} className={`${opponentId ? 'btn-outline' : 'btn-primary'} w-full`}>
                  Edit scrimmage
                </Link>
              )}
              {opponentId && !past && (
                <ActionButton
                  url={`${url}/confirm`}
                  method="DELETE"
                  label="Find another team"
                  busyLabel="Saving"
                  ask="Call it off with this team and put the scrimmage back on the list? We’ll message them."
                  className="btn-outline w-full"
                />
              )}
              <ActionButton
                url={url}
                method="DELETE"
                label="Delete scrimmage"
                busyLabel="Deleting"
                ask={
                  opponentId && !past
                    ? 'Delete this scrimmage? We’ll message the other coach that it’s off. This can’t be undone.'
                    : 'Delete this scrimmage? This can’t be undone.'
                }
                goTo="/scrimmages"
                className={red}
              />
            </>
          ) : (
            <>
              <h2 className="sr-only">Coach</h2>
              <Team coach={scrimmage.coach} region={scrimmage.region} />
              {!coach ? (
                <VerifyNotice>Verify your email to ask to play.</VerifyNotice>
              ) : isOpponent ? (
                <>
                  <MessageButton userId={scrimmage.coachId} label="Message the coach" />
                  {!past && (
                    <ActionButton
                      url={`${url}/confirm`}
                      method="DELETE"
                      label="We can’t play"
                      busyLabel="Saving"
                      ask="Pull out of this scrimmage? We’ll message the other coach."
                      className={red}
                    />
                  )}
                </>
              ) : (
                <>
                  {canAsk && <AskToPlay id={scrimmage.id} draft={draft} />}
                  {asked && (
                    <>
                      {!taken && !past && <Notice tone="success">You asked to play. The coach has your message.</Notice>}
                      <MessageButton userId={scrimmage.coachId} label="Open the conversation" />
                      {!taken && !past && (
                        <ActionButton
                          url={`${url}/ask`}
                          method="DELETE"
                          label="Take it back"
                          busyLabel="Saving"
                          className="btn-outline w-full"
                        />
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
          {!opponentId && !past && <ShareButton title={`${scrimmageTitle(scrimmage)} scrimmage`} />}
        </aside>
      </div>
    </>
  );
}
