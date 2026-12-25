import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Banner from '@/components/Banner';
import Disc from '@/components/Disc';
import ForChild from '@/components/ForChild';
import MessageButton from '@/components/MessageButton';
import Footage from '@/components/Footage';
import { ContactDetails, Facts } from '@/components/ProfileParts';
import VerifyNotice from '@/components/VerifyNotice';
import WaitingNotice from '@/components/WaitingNotice';
import Safety from '@/components/Safety';
import { PlayerShirt } from '@/components/cards';
import { Breadcrumbs } from '@/components/list-parts';
import { fullName } from '@/lib/format';
import { getPlayerForMember } from '@/lib/queries';
import { blocksBetween, UNREACHABLE } from '@/lib/conversations';
import { isMember, getSession, requireUser, seesPlayers } from '@/lib/session';

// Most players are minors. Their profiles stay out of search engines, and the
// title never carries their name.
export const metadata: Metadata = {
  title: 'Player profile',
  robots: { index: false, follow: false, noarchive: true, noimageindex: true },
};

export default async function PlayerPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const user = await requireUser(`/players/${userId}`);
  if (!isMember(await getSession())) {
    return (
      <div className="page max-w-2xl py-16">
        <h1 className="mb-6 text-title">Verify your email first</h1>
        <VerifyNotice>Player profiles are only open to members with a verified email.</VerifyNotice>
      </div>
    );
  }

  if (!seesPlayers(await getSession())) {
    return (
      <div className="page max-w-2xl py-16">
        <h1 className="mb-6 text-title">Player profiles open up soon</h1>
        <WaitingNotice />
      </div>
    );
  }

  const player = await getPlayerForMember(userId);
  if (!player) notFound();
  const isOwn = player.accountId === user.accountId;
  const { byMe, byThem } = await blocksBetween(user.accountId, player.accountId);
  const name = fullName(player, 'Player');

  return (
    <>
      <Banner photo="grass">
        <div className="page relative h-full">
          <PlayerShirt player={player} className="absolute -bottom-3 right-8 hidden h-72 w-72 rotate-6 lg:block" />
        </div>
      </Banner>
      <div className="page relative -mt-24 grid gap-6 pb-12 sm:-mt-28 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-9 rounded-2xl bg-white p-5 shadow-card sm:p-9">
          <Breadcrumbs items={[{ name: 'Players', href: '/players' }]} />
          <div className="flex items-center gap-5 sm:gap-7">
            {player.photoUrl ? (
              <Disc size="lg" photoUrl={player.photoUrl} />
            ) : (
              <span className="turf flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl sm:h-32 sm:w-32">
                <PlayerShirt player={player} className="h-24 w-24" />
              </span>
            )}
            <div className="min-w-0">
              <h1 className="text-title [overflow-wrap:anywhere]">{name}</h1>
              {player.team && <p className="mt-2 text-xl text-socal-slate">{player.team}</p>}
            </div>
          </div>
          <Facts
            items={[
              { label: 'Position', value: player.position },
              { label: 'Age group', value: player.ageGroup },
              { label: 'Level', value: player.level },
              { label: 'Region', value: player.region },
            ]}
          />
          {player.bio && (
            <section className="max-w-[65ch]">
              <h2 className="text-heading">About</h2>
              <p className="mt-3 whitespace-pre-line text-lg [overflow-wrap:anywhere]">{player.bio}</p>
            </section>
          )}
          <Footage media={player.media} name={name} />
        </div>
        <aside className="space-y-5 self-start rounded-2xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-sans text-lg font-semibold">Contact</h2>
          {player.byParent && <p className="!mt-2 leading-snug text-socal-slate">{player.firstName?.trim() || 'This player'}’s parent runs this profile and answers messages.</p>}
          {byMe || byThem ? (
            <p>{byMe ? `You blocked ${name}, so neither of you can message the other.` : UNREACHABLE}</p>
          ) : (
            <>
              {!user.children?.some((c) => c.id === player.userId) && (
                <>
                  <ForChild kids={user.children} current={user.id} />
                  <MessageButton userId={player.userId} label="Send a message" />
                </>
              )}
              <ContactDetails email={player.contactEmail} phone={player.contactPhone} />
            </>
          )}
          {!isOwn && <Safety userId={player.userId} name={name} blocked={byMe} className="border-t border-socal-line pt-4" />}
        </aside>
      </div>
    </>
  );
}
