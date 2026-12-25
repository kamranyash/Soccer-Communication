import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ScrimmageForm from '@/components/ScrimmageForm';
import VerifyNotice from '@/components/VerifyNotice';
import { EmptyState } from '@/components/list-parts';
import { getOwnCoach } from '@/lib/queries';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Post a scrimmage', robots: { index: false } };

export default async function CreateScrimmagePage() {
  const user = await requireUser('/scrimmages/create');

  if (user.role !== 'COACH') {
    return (
      <div className="page py-12">
        <EmptyState
          title="Only coaches can post scrimmages"
          action={<Link href="/pickup/create" className="btn-primary">Post a pickup game</Link>}
        >
          You&apos;re signed in as a player. You can post a pickup game instead.
        </EmptyState>
      </div>
    );
  }

  const coach = await getOwnCoach(user.id);

  return (
    <>
      <PageHeader title="Post a scrimmage" photo="drone" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        {user.emailVerified ? (
          <ScrimmageForm defaults={{ level: coach?.level, region: coach?.region }} />
        ) : (
          <VerifyNotice>Verify your email before you post.</VerifyNotice>
        )}
      </div>
    </>
  );
}
