import type { Metadata } from 'next';
import ForChild from '@/components/ForChild';
import PageHeader from '@/components/PageHeader';
import PickupForm from '@/components/PickupForm';
import VerifyNotice from '@/components/VerifyNotice';
import WaitingNotice from '@/components/WaitingNotice';
import { getOwnCoach, getOwnPlayer } from '@/lib/queries';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Post a pickup game', robots: { index: false } };

export default async function CreatePickupPage() {
  const user = await requireUser('/pickup/create');
  const profile = await (user.role === 'COACH' ? getOwnCoach(user.id) : getOwnPlayer(user.id));

  return (
    <>
      <PageHeader title="Post a pickup game" photo="ball" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        {user.emailVerified && !user.approved ? (
          <WaitingNotice>That includes posting pickup games. You can post tryouts and scrimmages already.</WaitingNotice>
        ) : user.emailVerified ? (
          <div className="space-y-5">
            <ForChild kids={user.children} current={user.id} />
            <PickupForm defaultRegion={profile?.region} />
          </div>
        ) : (
          <VerifyNotice>Verify your email before you post a game.</VerifyNotice>
        )}
      </div>
    </>
  );
}
