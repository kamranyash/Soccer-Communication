import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Disc from '@/components/Disc';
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
  const conversation = await getConversation(conversationId, mine);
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
            {profileHref ? (
              <Link href={profileHref} className="hover:text-socal-blue">
                {name}
              </Link>
            ) : (
              name
            )}
          </h1>
          {note && <p className="truncate leading-snug text-socal-slate">{note}</p>}
        </div>
      </div>
      <Thread
        conversationId={conversation.id}
        userId={me}
        otherName={name}
        initialMessages={conversation.messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
      />
      </div>
    </div>
  );
}
