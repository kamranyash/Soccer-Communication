import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import VerifyNotice from '@/components/VerifyNotice';
import { getOwnCoach, getOwnPlayer } from '@/lib/queries';
import { requireUser } from '@/lib/session';
import ProfileForm from './ProfileForm';

export const metadata: Metadata = { title: 'Edit profile', robots: { index: false } };

export default async function EditProfilePage() {
  const user = await requireUser('/profile/edit');
  const player = user.role === 'PLAYER' ? await getOwnPlayer(user.id) : null;
  const coach = user.role === 'COACH' ? await getOwnCoach(user.id) : null;
  if (!player && !coach) notFound();

  return (
    <>
      <PageHeader title="Edit profile" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        {user.emailVerified ? (
          <ProfileForm player={player} coach={coach} />
        ) : (
          <VerifyNotice>Verify your email before editing your profile.</VerifyNotice>
        )}
      </div>
    </>
  );
}
