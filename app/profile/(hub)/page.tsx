import type { Metadata } from 'next';
import Notice from '@/components/Notice';
import VerifyNotice from '@/components/VerifyNotice';
import { missingFrom } from '@/lib/missing';
import { getOwnCoach, getOwnPlayer } from '@/lib/queries';
import { requireUser } from '@/lib/session';
import Links from './Links';
import ProfileForm from './ProfileForm';
import { VideoUpload } from './uploads';

export const metadata: Metadata = { title: 'Your profile', robots: { index: false } };

export default async function ProfilePage() {
  const user = await requireUser('/profile');
  const isCoach = user.role === 'COACH';
  const coach = isCoach ? await getOwnCoach(user.id) : null;
  const player = isCoach ? null : await getOwnPlayer(user.id);
  const profile = coach ?? player;

  if (!user.emailVerified) {
    return <VerifyNotice>Verify your email to fill in your profile, appear in the directory and send messages.</VerifyNotice>;
  }
  const child = user.children && (profile?.firstName?.trim() || 'your child');
  if (!profile) return <Notice tone="error">We couldn’t find your profile. Write to us and we’ll sort it out.</Notice>;

  const missing = missingFrom(coach, player);

  return (
    // The key starts the forms over when a parent opens another child.
    <div key={user.id} data-child={child && user.id} className="space-y-10">
      {!profile.isPublic ? (
        <Notice>
          {child ? 'This profile is hidden, so nobody can find it.' : 'Your profile is hidden, so nobody can find you.'} Turn it back
          on under “Who can find {child ?? 'you'}”.
        </Notice>
      ) : (
        missing.length > 0 && (
          <Notice>
            Still missing: {missing.join(', ')}.{' '}
            {coach && !coach.club && !coach.bio
              ? 'You’ll show up in the list of coaches once you add your club.'
              : 'Filled-in profiles are easier to find.'}
          </Notice>
        )
      )}
      <ProfileForm player={player} coach={coach} child={child} />
      <Links media={profile.media} isCoach={isCoach} />
      {player && <VideoUpload media={player.media} />}
    </div>
  );
}
