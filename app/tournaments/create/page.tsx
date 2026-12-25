import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import TournamentForm from '@/components/TournamentForm';
import VerifyNotice from '@/components/VerifyNotice';
import { EmptyState } from '@/components/list-parts';
import { getOwnCoach } from '@/lib/queries';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Post a tournament', robots: { index: false } };

export default async function CreateTournamentPage() {
  const user = await requireUser('/tournaments/create');

  if (user.role !== 'COACH') {
    return (
      <div className="page py-12">
        <EmptyState
          title="Only coaches can post tournaments"
          action={<Link href="/tournaments" className="btn-primary">See tournaments</Link>}
        >
          You can say you’re free to guest play at any tournament on the list.
        </EmptyState>
      </div>
    );
  }

  const coach = await getOwnCoach(user.id);
  return (
    <>
      <PageHeader title="Post a tournament" photo="field" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        {user.emailVerified ? (
          <TournamentForm region={coach?.region} />
        ) : (
          <VerifyNotice>Verify your email before you post.</VerifyNotice>
        )}
      </div>
    </>
  );
}
