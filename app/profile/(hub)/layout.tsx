import Link from 'next/link';
import Banner from '@/components/Banner';
import ChildSwitch from '@/components/ChildSwitch';
import { isAdmin } from '@/lib/admin';
import { fullName, joinParts } from '@/lib/format';
import { positionText, regionByName } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { getOwnCoach, getOwnPlayer } from '@/lib/queries';
import { getSession } from '@/lib/session';
import PhotoCircle from './PhotoCircle';
import Tabs from './Tabs';

/** Everything that's yours, under one picture. */
export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const user = (await getSession())?.user;
  // The page itself sends these people to sign in or finish signing up.
  if (!user || user.role === 'VISITOR' || user.role === 'PARENT') return children;

  const isCoach = user.role === 'COACH';
  const coach = isCoach ? await getOwnCoach(user.id) : null;
  const player = isCoach ? null : await getOwnPlayer(user.id);
  const profile = coach ?? player;
  const line = coach
    ? joinParts('Coach', coach.club, coach.teamName)
    : joinParts('Player', player?.ageGroup, positionText(player?.position)?.split(',')[0], player?.team);

  return (
    <>
      <Banner photo={regionPhoto(regionByName(profile?.region)?.slug) ?? 'grass'}>
        {user.children && (
          <div className="page absolute inset-x-0 top-0 max-w-5xl pt-4 sm:pt-7">
            <ChildSwitch kids={user.children} current={user.id} />
          </div>
        )}
      </Banner>
      <div className="page relative max-w-5xl pb-16">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3 sm:gap-x-8">
          <PhotoCircle
            key={user.id}
            child={user.children && user.id}
            photoUrl={profile?.photoUrl ?? null}
            canEdit={!!user.emailVerified}
            isCoach={isCoach}
            name={coach?.club}
            region={profile?.region}
            position={player?.position}
          />
          <div className="min-w-0 flex-1 basis-60 sm:pb-3">
            <h1 className="text-title [overflow-wrap:anywhere]">{fullName(profile, user.children ? 'Add a name' : 'Add your name')}</h1>
            <p className="mt-1 text-lg leading-snug text-socal-slate [overflow-wrap:anywhere]">{line.join(', ')}</p>
          </div>
          {(await isAdmin()) && (
            <Link href="/admin" prefetch={false} className="btn-primary sm:mb-3">
              Admin
            </Link>
          )}
          {user.emailVerified && profile?.isPublic && (
            <Link href={`/${isCoach ? 'coaches' : 'players'}/${user.id}`} className="btn-outline sm:mb-3">
              See it as others do
            </Link>
          )}
        </div>
        <Tabs isCoach={isCoach} child={user.children && user.id} />
        {children}
      </div>
    </>
  );
}
