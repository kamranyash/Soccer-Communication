import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Banner from '@/components/Banner';
import Crest from '@/components/Crest';
import Disc from '@/components/Disc';
import JsonLd from '@/components/JsonLd';
import ForChild from '@/components/ForChild';
import MessageButton from '@/components/MessageButton';
import Safety from '@/components/Safety';
import { ContactDetails, Facts, Seasons, TeamLinks } from '@/components/ProfileParts';
import { Breadcrumbs } from '@/components/list-parts';
import { POST_LIST, PostCard } from '@/components/cards';
import { excerpt, fullName, joinParts } from '@/lib/format';
import { fitTitle, openGraph, pageTitle } from '@/lib/metadata';
import { regionByName } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { blocksBetween, UNREACHABLE } from '@/lib/conversations';
import { getCoach } from '@/lib/queries';
import { latestRecord } from '@/lib/record';
import { getSession, isMember } from '@/lib/session';
import { SITE_URL } from '@/lib/site';
import { breadcrumbs } from '@/lib/structured-data';

type Props = { params: Promise<{ userId: string }> };

async function load(userId: string) {
  const session = await getSession();
  const member = isMember(session);
  const coach = await getCoach(userId, member);
  if (!coach) notFound();
  return { coach, member, user: session?.user };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { coach } = await load((await params).userId);
  const name = fullName(coach, 'Coach');
  const title = fitTitle(
    joinParts(name, coach.club && `${coach.club} Soccer Coach`.replace(/soccer soccer/i, 'Soccer')).join(', '),
    joinParts(name, coach.club).join(', '),
    name
  );
  const about = `${name} coaches ${joinParts(coach.teamName, coach.level, coach.club).join(', ') || 'club soccer'} in ${
    regionByName(coach.region)?.inName ?? 'Southern California'
  }.`;
  // A one-line bio says too little by itself.
  const description = excerpt(
    coach.bio && coach.bio.length > 80
      ? coach.bio
      : joinParts(about, coach.bio, 'See open tryouts and guest player spots and send a message.').join(' ')
  );
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: `/coaches/${coach.userId}` },
    openGraph: openGraph({ title, description, url: `/coaches/${coach.userId}` }),
    // Profiles with nothing filled in yet have nothing to offer a searcher.
    ...(!coach.club && !coach.bio && { robots: { index: false, follow: true } }),
  };
}

export default async function CoachPage({ params }: Props) {
  const { coach, member, user } = await load((await params).userId);
  const name = fullName(coach, 'Coach');
  const region = regionByName(coach.region);
  const url = `${SITE_URL}/coaches/${coach.userId}`;
  const { byMe, byThem } = user ? await blocksBetween(user.accountId, coach.userId) : { byMe: false, byThem: false };

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            breadcrumbs([
              { name: 'Coaches', path: '/coaches' },
              { name, path: `/coaches/${coach.userId}` },
            ]),
            {
              '@type': 'ProfilePage',
              url,
              mainEntity: {
                '@type': 'Person',
                '@id': url,
                name,
                jobTitle: 'Soccer coach',
                ...(coach.photoUrl && { image: new URL(coach.photoUrl, SITE_URL).href }),
                ...(coach.bio && { description: excerpt(coach.bio, 300) }),
                ...(coach.club && { worksFor: { '@type': 'SportsOrganization', name: coach.club, sport: 'Soccer' } }),
              },
            },
          ],
        }}
      />
      <Banner photo={regionPhoto(region?.slug) ?? 'corner'} />
      <div className="page relative -mt-24 grid gap-6 pb-12 sm:-mt-28 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-9 rounded-2xl bg-white p-5 shadow-card sm:p-9">
          <Breadcrumbs
        items={[
          { name: 'Coaches', href: '/coaches' },
          ...(region ? [{ name: region.name, href: `/tryouts/${region.slug}` }] : []),
        ]}
      />
          <div className="flex items-center gap-5 sm:gap-7">
            {coach.photoUrl ? (
              <Disc size="lg" photoUrl={coach.photoUrl} />
            ) : (
              <Crest name={coach.club || name} region={coach.region} className="-ml-2 h-32 w-32 shrink-0 sm:h-36 sm:w-36" />
            )}
            <div className="min-w-0">
              <h1 className="text-title [overflow-wrap:anywhere]">{name}</h1>
              {coach.club && <p className="mt-2 text-xl text-socal-slate">{coach.club}</p>}
            </div>
          </div>
          <Facts
            items={[
              { label: 'Team', value: coach.teamName },
              { label: 'Level', value: coach.level },
              { label: 'Record', value: latestRecord(coach.record) },
              { label: 'Region', value: coach.region },
            ]}
          />
          {coach.bio && (
            <section className="max-w-[65ch]">
              <h2 className="text-heading">About</h2>
              <p className="mt-3 whitespace-pre-line text-lg [overflow-wrap:anywhere]">{coach.bio}</p>
            </section>
          )}
          <Seasons record={coach.record} />
          <TeamLinks media={coach.media} />
          <section>
            <h2 className="text-heading">Open spots</h2>
            {coach.posts.length > 0 ? (
              <ul className={`mt-4 ${POST_LIST}`}>
                {coach.posts.map((post) => (
                  <li key={post.id}>
                    <PostCard post={post} as="h3" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-socal-slate">
                Nothing posted right now. You can still message to ask about upcoming tryouts.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5 self-start rounded-2xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-sans text-lg font-semibold">Contact</h2>
          {byMe || byThem ? (
            <p>{byMe ? `You blocked ${name}, so neither of you can message the other.` : UNREACHABLE}</p>
          ) : (
            <>
              <ForChild kids={user?.children} current={user?.id} />
              <MessageButton userId={coach.userId} label="Send a message" />
              {member ? (
                <ContactDetails email={coach.contactEmail} phone={coach.contactPhone} />
              ) : (
                <p className="text-socal-slate">Email and phone are shown to signed-in members.</p>
              )}
            </>
          )}
          {member && user?.accountId !== coach.userId && (
            <Safety userId={coach.userId} name={name} blocked={byMe} className="border-t border-socal-line pt-4" />
          )}
        </aside>
      </div>
    </>
  );
}
