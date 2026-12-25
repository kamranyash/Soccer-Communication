import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Disc from '@/components/Disc';
import Safety from '@/components/Safety';
import WaitingNotice from '@/components/WaitingNotice';
import { isApproved } from '@/lib/approval';
import { blocksBetween, whyNot } from '@/lib/conversations';
import { fullName, initials, memberName } from '@/lib/format';
import { ownIds } from '@/lib/family';
import { getConversation } from '@/lib/queries';
import { requireUser } from '@/lib/session';
import Thread from './Thread';

export const metadata: Metadata = { title: 'Conversation', robots: { index: false } };

export default async function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const user = await requireUser(`/profile/messages/${conversationId}`);
  // A parent can open any of their children's conversations, whichever child they have open.
  const mine = ownIds(user);
  const conversation = await getConversation(conversationId, mine, user.approved);
  if (!conversation) notFound();

  const me = conversation.participants.find((p) => mine.includes(p.userId))!.userId;
  const child = user.children?.find((c) => c.id === me);
  const other = conversation.participants.find((p) => p.userId !== me)?.user;
  const name = other ? memberName(other) : 'Former member';
  const profile = other?.coachProfile ?? other?.playerProfile;
  const profileHref = other && `/${other.role === 'COACH' ? 'coaches' : 'players'}/${other.id}`;

  // Both sides should know when it's a parent writing, not a kid.
  const note = child
    ? `About ${child.name}`
    : other?.parentId && `${fullName({ firstName: other.playerProfile?.firstName }, 'This player')}’s parent answers here`;
  const [stopped, { byMe }] = other
    ? await Promise.all([whyNot(me, other.id), blocksBetween(user.accountId, other.parentId ?? other.id)])
    : [null, { byMe: false }];

  return (
    <div data-child={child && me} data-fixed className="page h-[calc(100dvh-var(--header))] min-h-[26rem] max-w-3xl py-3 sm:py-6">
      <div className="card flex h-full flex-col p-4 sm:p-6">
      <div className="flex items-center gap-4 border-b border-socal-line pb-4">
        <Link href="/profile/messages" className="btn-outline px-4">
          Back
        </Link>
        <Disc photoUrl={profile?.photoUrl} initials={initials(profile)} />
        <div className="min-w-0">
          <h1 className="truncate text-subheading sm:text-heading">
            {profileHref && !conversation.locked ? (
              <Link href={profileHref} className="hover:text-socal-blue">
                {name}
              </Link>
            ) : (
              name
            )}
          </h1>
          {note && <p className="truncate leading-snug text-socal-slate">{note}</p>}
          {other && <Safety userId={other.id} name={name} blocked={byMe} conversationId={conversation.id} className="mt-0.5" />}
        </div>
      </div>
      {conversation.locked ? (
        <div className="py-5">
          <WaitingNotice>
            {conversation.messages.length > 0 ? `${name} wrote to you. You can read it and answer once you’re approved.` : 'You can write to each other once you’re approved.'}
          </WaitingNotice>
        </div>
      ) : (
        <Thread
          conversationId={conversation.id}
          userId={me}
          otherName={name}
          initialMessages={conversation.messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
          stopped={stopped}
          hint={other && !isApproved(other) && user.role !== 'COACH' ? 'We’re still checking this coach. They can read and answer this once they’re approved.' : undefined}
        />
      )}
      </div>
    </div>
  );
}
