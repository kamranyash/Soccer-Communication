import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import ActionButton from '@/components/ActionButton';
import Banner from '@/components/Banner';
import Face from '@/components/Face';
import ForChild from '@/components/ForChild';
import JsonLd from '@/components/JsonLd';
import Notice from '@/components/Notice';
import ShareButton from '@/components/ShareButton';
import VerifyNotice from '@/components/VerifyNotice';
import { DateTile, POST_LIST } from '@/components/cards';
import { TournamentRow } from '@/components/lists/TournamentsList';
import { Breadcrumbs } from '@/components/list-parts';
import { excerpt, formatFullDay, fullName, joinParts, mapUrl } from '@/lib/format';
import { siteName } from '@/lib/links';
import { fitTitle, openGraph, pageTitle } from '@/lib/metadata';
import { positionText, regionByName } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { getSession, isMember, seesPlayers } from '@/lib/session';
import { breadcrumbs, tournamentEvent } from '@/lib/structured-data';
import { dayOf, daysLabel, shortDays, today, whoFor, withYear } from '@/lib/tournament-dates';
import { getTournament, listTournaments, whoIsGoing } from '@/lib/tournaments';

type Props = { params: Promise<{ id: string }> };

const load = cache(async (id: string) => {
  const session = await getSession();
  const tournament = await getTournament(id, session?.user.id);
  if (!tournament) notFound();
  return { tournament, session };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tournament: t } = await load((await params).id);
  const name = withYear(t);
  const days = shortDays(t.starts, t.ends);
  const title = fitTitle(`${name}: ${days}, ${t.region}`, `${name}: ${days}`, name);
  const description = excerpt(
    joinParts(`${name}: ${daysLabel(t.starts, t.ends)}, ${t.place ?? t.region}.`, whoFor(t) && `${whoFor(t)}.`, t.fee && `Entry fee ${t.fee}.`, t.note).join(' ')
  );
  const url = `/tournaments/${t.id}`;
  // Drop the default image so opengraph-image.tsx in this folder is used.
  const { images: _default, ...og } = openGraph({ title, description, url });
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: url },
    openGraph: og,
    ...(t.ends < today() && { robots: { index: false, follow: true } }),
  };
}

const box = 'rounded-xl bg-socal-mist p-4';
const value = 'mt-0.5 text-lg font-semibold leading-snug [overflow-wrap:anywhere]';

function Person({ href, face, name, line }: { href: string; face: React.ReactNode; name: string; line: string }) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-4 py-3">
        {face}
        <span className="min-w-0">
          <span className="block font-semibold leading-snug group-hover:text-socal-blue">{name}</span>
          <span className="block leading-snug text-socal-slate">{line}</span>
        </span>
      </Link>
    </li>
  );
}

export default async function TournamentPage({ params }: Props) {
  const { tournament: t, session } = await load((await params).id);
  const [{ ids, teams, players }, local] = await Promise.all([whoIsGoing(t.id), listTournaments({ region: t.region })]);
  // The three closest in time, so a team that can't make this one sees what else fits.
  const apart = (day: string) => Math.abs(dayOf(day).getTime() - dayOf(t.starts).getTime());
  const others = local.items
    .filter((o) => o.id !== t.id)
    .sort((a, b) => apart(a.starts) - apart(b.starts))
    .slice(0, 3)
    .sort((a, b) => a.starts.localeCompare(b.starts));
  const member = isMember(session);
  const isCoach = session?.user.role === 'COACH';
  const sees = seesPlayers(session);
  const kids = session?.user.children;
  const child = kids?.find((c) => c.id === session?.user.id)?.name;
  const isOwner = !!t.coachId && t.coachId === session?.user.id;
  const going = !!session && ids.includes(session.user.id);
  const past = t.ends < today();
  const url = `/api/tournaments/${t.id}`;
  const region = regionByName(t.region);
  const who = whoFor(t);
  const crumbs = [
    { name: 'Tournaments', href: '/tournaments' },
    ...(region ? [{ name: region.name, href: `/tournaments/in/${region.slug}` }] : []),
  ];

  const facts = [
    { label: 'Dates', value: daysLabel(t.starts, t.ends) },
    { label: 'Where', value: t.place ?? `${t.region}, fields not posted yet`, map: t.place },
    { label: 'Who for', value: joinParts(who || 'Ages not posted yet', t.aysoOnly && 'AYSO teams only').join(', ') },
    ...(t.fee ? [{ label: 'Entry fee', value: t.fee }] : []),
    ...(t.deadline ? [{ label: t.deadline < today() ? 'Sign-ups closed' : 'Sign up by', value: formatFullDay(dayOf(t.deadline)) }] : []),
  ];
  const summary = joinParts(
    teams.length > 0 ? `${teams.length} ${teams.length === 1 ? 'team is' : 'teams are'} going` : null,
    players.length > 0 ? `${players.length} ${players.length === 1 ? 'player' : 'players'} can guest` : null
  ).join(' and ');

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            ...(past ? [] : [tournamentEvent(t)]),
            breadcrumbs([
              ...crumbs.map((c) => ({ name: c.name, path: c.href })),
              { name: withYear(t), path: `/tournaments/${t.id}` },
            ]),
          ],
        }}
      />
      <Banner photo={regionPhoto(region?.slug) ?? 'field'} />
      <div className="page relative -mt-24 grid gap-6 pb-12 sm:-mt-28 lg:grid-cols-[1fr_21rem]">
        <article className="min-w-0 rounded-2xl bg-white p-5 shadow-card sm:p-9">
          <Breadcrumbs items={crumbs} />
          {past && (
            <div className="mt-6">
              <Notice>
                This one is over. <Link href="/tournaments" className="link">See what’s next</Link>
              </Notice>
            </div>
          )}
          <div className="mt-6 flex items-start gap-5 sm:gap-7">
            <DateTile date={dayOf(t.starts)} className="sm:origin-top-left sm:scale-110" />
            <div className="min-w-0">
              <h1 className="text-title [overflow-wrap:anywhere]">{withYear(t)}</h1>
              {t.host && <p className="mt-2 text-lg text-socal-slate">{t.coachId ? 'Posted by a coach at' : 'Hosted by'} {t.host}</p>}
            </div>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} className={box}>
                <dt className="text-socal-slate">{fact.label}</dt>
                <dd className={value}>
                  {fact.value}
                  {'map' in fact && fact.map && (
                    <a className="link ml-2 whitespace-nowrap text-base" target="_blank" rel="noopener noreferrer" href={mapUrl(fact.map)}>
                      Map
                    </a>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          {t.note && <p className="mt-8 max-w-[65ch] whitespace-pre-line text-lg [overflow-wrap:anywhere]">{t.note}</p>}
          {t.checkedOn && (
            <p className="mt-6 max-w-[65ch] text-socal-slate">
              We found this on {t.host}’s own page on {formatFullDay(dayOf(t.checkedOn))}. Plans change, so check there before you
              book anything.
            </p>
          )}

          <section className="mt-10">
            <h2 className="text-heading">Who’s going</h2>
            {!summary ? (
              <p className="mt-3 max-w-[60ch] text-socal-slate">
                Nobody has said yet. Coaches, add your team. Players, say you can guest and coaches going will see you.
              </p>
            ) : !member ? (
              <p className="mt-3 text-socal-slate">{summary}. Sign in with a verified email to see who.</p>
            ) : (
              <div className="mt-4 grid gap-x-10 gap-y-7 sm:grid-cols-2">
                {teams.length > 0 && (
                  <div>
                    <h3 className="font-sans text-base font-bold">Teams</h3>
                    <ul className="mt-1 divide-y divide-socal-line border-y border-socal-line">
                      {teams.map((c) => (
                        <Person
                          key={c.userId}
                          href={`/coaches/${c.userId}`}
                          face={<Face isCoach photoUrl={c.photoUrl} name={c.club} region={c.region} className="h-12 w-12" />}
                          name={joinParts(c.club, c.teamName).join(', ') || fullName(c, 'Coach')}
                          line={joinParts(fullName(c, 'Coach'), c.level).join(', ')}
                        />
                      ))}
                    </ul>
                  </div>
                )}
                {players.length > 0 && (
                  <div>
                    <h3 className="font-sans text-base font-bold">Players who can guest</h3>
                    {isCoach && sees ? (
                      <ul className="mt-1 divide-y divide-socal-line border-y border-socal-line">
                        {players.map((p) => (
                          <Person
                            key={p.userId}
                            href={`/players/${p.userId}`}
                            face={<Face isCoach={false} photoUrl={p.photoUrl} position={p.position} region={p.region} className="h-12 w-12" />}
                            name={fullName(p, 'Player')}
                            line={joinParts(positionText(p.position), p.ageGroup, p.level).join(', ') || 'Profile not filled in yet'}
                          />
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-socal-slate">{players.length} so far. {isCoach ? 'You’ll see who once you’re approved.' : 'Only coaches see who.'}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </article>

        <aside className="space-y-4 self-start rounded-2xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
          {t.url && !past && (
            <a href={t.url} target="_blank" rel={`noopener noreferrer${t.coachId ? ' nofollow ugc' : ''}`} className="btn-primary w-full">
              {t.coachId ? `Sign up on ${siteName(t.url)}` : 'See the host’s page'}
            </a>
          )}
          {!past && member && <ForChild kids={kids} current={session?.user.id} />}
          {!past &&
            (!session ? (
              <Link href={`/auth/signin?next=/tournaments/${t.id}`} className="btn-outline w-full">
                Sign in to say you’re going
              </Link>
            ) : !member ? (
              <VerifyNotice>Verify your email to say you’re going.</VerifyNotice>
            ) : going ? (
              <>
                <Notice tone="success">
                  {isCoach ? 'Your team is on the list. Players can message you about guest spots.' : child ? `Coaches going can see ${child}’s profile and message you.` : 'Coaches going can see you and message you.'}
                </Notice>
                <ActionButton url={`${url}/going`} method="DELETE" label={isCoach ? 'We’re not going' : child ? `Take ${child} off` : 'Take me off'} busyLabel="Saving" className="btn-outline w-full" />
              </>
            ) : (
              <ActionButton
                url={`${url}/going`}
                label={isCoach ? 'My team is going' : child ? `${child} can guest play` : 'I can guest play'}
                busyLabel="Saving"
                className={`${t.url ? 'btn-outline' : 'btn-primary'} w-full`}
              />
            ))}
          {isCoach && going && !past && (
            <Link href="/posts/create" className="btn-outline w-full">
              Post a guest spot
            </Link>
          )}
          {isOwner && (
            <>
              {!past && (
                <Link href={`/tournaments/${t.id}/edit`} className="btn-outline w-full">
                  Edit tournament
                </Link>
              )}
              <ActionButton
                url={url}
                method="DELETE"
                label="Delete tournament"
                busyLabel="Deleting"
                ask="Delete this tournament? This can’t be undone."
                goTo="/tournaments"
                className="btn w-full border border-socal-line text-socal-red hover:border-socal-red"
              />
            </>
          )}
          <ShareButton title={t.name} />
        </aside>
      </div>

      {others.length > 0 && (
        <section className="page pb-12">
          <h2 className="text-heading">Other tournaments in {region?.inName ?? t.region}</h2>
          <ul className={`mt-5 ${POST_LIST}`}>
            {others.map((other) => (
              <li key={other.id}>
                <TournamentRow tournament={other} as="h3" />
              </li>
            ))}
          </ul>
          {region && (
            <Link href={`/tournaments/in/${region.slug}`} className="link mt-5 inline-block">
              See every tournament in {region.inName}
            </Link>
          )}
        </section>
      )}
    </>
  );
}
