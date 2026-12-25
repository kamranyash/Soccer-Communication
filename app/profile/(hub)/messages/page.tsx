import type { Metadata } from 'next';
import Link from 'next/link';
import ConversationList from '@/components/ConversationList';
import VerifyNotice from '@/components/VerifyNotice';
import WaitingNotice from '@/components/WaitingNotice';
import { EmptyState } from '@/components/list-parts';
import { listConversations } from '@/lib/queries';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Messages', robots: { index: false } };

export default async function MessagesPage() {
  const user = await requireUser('/profile/messages');
  const conversations = await listConversations(user);
  const browse = !user.approved
    ? { href: '/posts/create', label: 'Post an open spot' }
    : user.role === 'COACH' ? { href: '/players', label: 'Find players' } : { href: '/coaches', label: 'Find coaches' };

  return (
    <div className="max-w-3xl">
      <h2 className="sr-only">Messages</h2>
      {!user.emailVerified && (
        <div className="mb-5">
          <VerifyNotice>Verify your email to send messages.</VerifyNotice>
        </div>
      )}
      {user.emailVerified && !user.approved && (
        <div className="mb-5">
          <WaitingNotice />
        </div>
      )}
      {conversations.length === 0 ? (
        <EmptyState
          title="No messages yet"
          action={<Link href={browse.href} className="btn-primary">{browse.label}</Link>}
        >
          Open a profile or a post and send the first message. Replies show up here.
        </EmptyState>
      ) : (
        <ConversationList conversations={conversations} userId={user.id} />
      )}
    </div>
  );
}
