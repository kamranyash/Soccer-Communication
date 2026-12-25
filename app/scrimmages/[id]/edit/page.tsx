import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import ScrimmageForm from '@/components/ScrimmageForm';
import { toPacificInput } from '@/lib/format';
import { getScrimmage } from '@/lib/games';
import { isMember, requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Edit scrimmage', robots: { index: false } };

export default async function EditScrimmagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/scrimmages/${id}/edit`);
  const scrimmage = await getScrimmage(id, user.id, user.role === 'COACH');
  if (!scrimmage?.isOwner || !isMember({ user })) notFound();

  return (
    <>
      <PageHeader title="Edit scrimmage" photo="drone" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        <ScrimmageForm
          scrimmage={{
            id: scrimmage.id,
            ageGroup: scrimmage.ageGroup,
            gender: scrimmage.gender,
            level: scrimmage.level,
            hasField: scrimmage.hasField,
            place: scrimmage.place,
            region: scrimmage.region,
            date: toPacificInput(scrimmage.date),
            note: scrimmage.note,
          }}
        />
      </div>
    </>
  );
}
