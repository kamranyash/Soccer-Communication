import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import TournamentForm from '@/components/TournamentForm';
import { prisma } from '@/lib/db';
import { isMember, requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Edit tournament', robots: { index: false } };

export default async function EditTournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/tournaments/${id}/edit`);
  const tournament = await prisma.tournament.findFirst({
    where: { id, coachId: user.id },
    select: {
      id: true, name: true, starts: true, ends: true, youngest: true, oldest: true, gender: true,
      region: true, place: true, fee: true, deadline: true, url: true, note: true,
    },
  });
  if (!tournament || !isMember({ user })) notFound();
  return (
    <>
      <PageHeader title="Edit tournament" photo="field" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        <TournamentForm tournament={tournament} />
      </div>
    </>
  );
}
