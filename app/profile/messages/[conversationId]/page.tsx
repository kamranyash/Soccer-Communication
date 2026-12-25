import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Disc from '@/components/Disc';
import { initials, memberName } from '@/lib/format';
import { getConversation } from '@/lib/queries';
import { requireUser } from '@/lib/session';
import Thread from './Thread';

export const metadata: Metadata = { title: 'Conversation', robots: { index: false } };

export default async function ConversationPage({ params }: { params: { conversationId: string } }) {
  const user = await requireUser(`/profile/messages/${params.conversationId}`);
  const conversation = await getConversation(params.conversationId, user.id);
  if (!conversation) notFound();

  const other = conversation.participants.find((p) => p.userId !== user.id)?.user;
  const name = other ? memberName(other) : 'Former member';
  const profile = other?.coachProfile ?? other?.playerProfile;
  const profileHref = other && `/${other.role === 'COACH' ? 'coaches' : 'players'}/${other.id}`;

  return (
    <div className="page h-[calc(100dvh-var(--header))] min-h-[26rem] max-w-3xl py-3 sm:py-6">
      <div className="card flex h-full flex-col p-4 sm:p-6">
      <div className="flex items-center gap-4 border-b border-socal-line pb-4">
        <Link href="/profile/messages" className="btn-outline px-4">
          Back
        </Link>
        <Disc photoUrl={profile?.photoUrl} initials={initials(profile)} />
        <h1 className="min-w-0 truncate text-subheading sm:text-heading">
          {profileHref ? (
            <Link href={profileHref} className="hover:text-socal-blue">
              {name}
            </Link>
          ) : (
            name
          )}
        </h1>
      </div>
      <Thread
        conversationId={conversation.id}
        userId={user.id}
        otherName={name}
        initialMessages={conversation.messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
      />
      </div>
    </div>
  );
}
