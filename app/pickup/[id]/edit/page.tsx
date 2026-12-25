import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import PickupForm from '@/components/PickupForm';
import { toPacificInput } from '@/lib/format';
import { getGame, getGameForMember } from '@/lib/games';
import { PICKUP_LENGTHS } from '@/lib/options';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Edit pickup game', robots: { index: false } };

export default async function EditPickupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/pickup/${id}/edit`);
  const game = await getGame(id);
  if (!game || game.hostId !== user.id || !user.emailVerified || !user.approved || game.cancelledAt || game.endsAt <= new Date()) notFound();
  const more = (await getGameForMember(game.id))!;
  const minutes = String(Math.round((game.endsAt.getTime() - game.startsAt.getTime()) / 60_000));

  return (
    <>
      <PageHeader title="Edit pickup game" photo="ball" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        <PickupForm
          game={{
            id: game.id,
            startsAt: toPacificInput(game.startsAt),
            minutes: PICKUP_LENGTHS.some((l) => l.value === minutes) ? minutes : '120',
            place: more.place,
            city: game.city,
            region: game.region,
            ages: game.ages,
            level: game.level,
            needed: game.needed,
            note: more.note,
          }}
        />
      </div>
    </>
  );
}
