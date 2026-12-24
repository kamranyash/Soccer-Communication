import type { Metadata } from 'next';
import Link from 'next/link';
import Banner from '@/components/Banner';
import Crest from '@/components/Crest';
import Disc from '@/components/Disc';
import Notice from '@/components/Notice';
import Footage from '@/components/Footage';
import { ContactDetails, Facts, Seasons, TeamLinks } from '@/components/ProfileParts';
import VerifyNotice from '@/components/VerifyNotice';
import { PlayerShirt } from '@/components/cards';
import { fullName } from '@/lib/format';
import { regionByName } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { getOwnCoach, getOwnPlayer } from '@/lib/queries';
import { latestRecord } from '@/lib/record';
import { requireUser } from '@/lib/session';
import DeleteAccount from './DeleteAccount';

export const metadata: Metadata = { title: 'Your profile', robots: { index: false } };

export default async function ProfilePage() {
  const user = await requireUser('/profile');
  const isCoach = user.role === 'COACH';
  const [player, coach] = await Promise.all([
    isCoach ? null : getOwnPlayer(user.id),
    isCoach ? getOwnCoach(user.id) : null,
  ]);
  const profile = coach ?? player;
  const name = fullName(profile, 'Add your name');

  const facts = coach
    ? [
        { label: 'Team', value: coach.teamName },
        { label: 'Level', value: coach.level },
        { label: 'Record', value: latestRecord(coach.record) },
        { label: 'Region', value: coach.region },
      ]
    : [
        { label: 'Position', value: player?.position },
        { label: 'Age group', value: player?.ageGroup },
        { label: 'Level', value: player?.level },
        { label: 'Region', value: player?.region },
      ];
  const missing = [
    ...(profile?.firstName ? [] : ['name']),
    ...(coach && !coach.club ? ['club'] : []),
    ...facts.filter((f) => !f.value && f.label !== 'Record').map((f) => f.label.toLowerCase()),
    ...(profile?.photoUrl ? [] : ['photo']),
    ...(player && !player.media.length ? ['game footage'] : []),
  ];

  return (
    <>
      <Banner photo={(isCoach && regionPhoto(regionByName(profile?.region)?.slug)) || 'grass'} />
      <div className="page relative -mt-24 max-w-5xl pb-12 sm:-mt-28">
      <div className="space-y-9 rounded-2xl bg-white p-5 shadow-card sm:p-9">
        {!user.emailVerified ? (
          <VerifyNotice>Verify your email to appear in the directory and send messages.</VerifyNotice>
        ) : profile && !profile.isPublic ? (
          <Notice>Your profile is hidden. Edit it to appear in the directory again.</Notice>
        ) : missing.length > 0 ? (
          <Notice>Still missing: {missing.join(', ')}. Filled-in profiles are easier to find.</Notice>
        ) : null}

      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-5 sm:gap-7">
          {profile?.photoUrl ? (
            <Disc size="lg" photoUrl={profile.photoUrl} />
          ) : coach ? (
            <Crest name={coach.club || name} region={coach.region} className="-ml-2 h-32 w-32 shrink-0 sm:h-36 sm:w-36" />
          ) : (
            <span className="turf flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl sm:h-32 sm:w-32">
              <PlayerShirt player={{ position: player?.position ?? null, region: player?.region ?? null }} className="h-24 w-24" />
            </span>
          )}
          <div className="min-w-0">
            <h1 className="text-title [overflow-wrap:anywhere]">{name}</h1>
            <p className="mt-2 text-xl text-socal-slate">
              {(coach ? coach.club : player?.team) || (isCoach ? 'Coach' : 'Player')}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/profile/edit" className="btn-primary">
            Edit profile
          </Link>
          {isCoach && (
            <Link href="/posts/my-posts" className="btn-outline">
              My posts
            </Link>
          )}
          {user.emailVerified && profile?.isPublic && (
            <Link href={`/${isCoach ? 'coaches' : 'players'}/${user.id}`} className="btn-outline">
              See it as others do
            </Link>
          )}
        </div>
      </div>

      <Facts items={facts} />

      {profile?.bio && (
        <section className="max-w-[65ch]">
          <h2 className="text-heading">About</h2>
          <p className="mt-3 whitespace-pre-line text-lg [overflow-wrap:anywhere]">{profile.bio}</p>
        </section>
      )}
      {coach && <Seasons record={coach.record} />}
      {coach && <TeamLinks media={coach.media} />}
      {player && <Footage media={player.media} name={name} />}
      {(profile?.contactEmail || profile?.contactPhone) && (
        <section>
          <h2 className="mb-3 text-heading">Contact details members see</h2>
          <ContactDetails email={profile.contactEmail} phone={profile.contactPhone} />
        </section>
      )}

      <DeleteAccount />
      </div>
      </div>
    </>
  );
}
