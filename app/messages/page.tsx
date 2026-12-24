import type { Metadata } from 'next';
import Link from 'next/link';
import Disc from '@/components/Disc';
import PageHeader from '@/components/PageHeader';
import VerifyNotice from '@/components/VerifyNotice';
import { EmptyState } from '@/components/list-parts';
import { formatDay, initials, memberName } from '@/lib/format';
import { listConversations } from '@/lib/queries';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Messages', robots: { index: false } };

export default async function MessagesPage() {
  const user = await requireUser('/messages');
  const conversations = await listConversations(user.id);
  const browse = user.role === 'COACH' ? { href: '/players', label: 'Find players' } : { href: '/coaches', label: 'Find coaches' };

  return (
    <>
      <PageHeader title="Messages" photo="net" />
      <div className="page relative z-10 -mt-16 max-w-3xl">
      {!user.emailVerified && (
        <div className="card mb-4 p-4">
          <VerifyNotice>Verify your email to send messages.</VerifyNotice>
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
        <ul className="card divide-y divide-socal-line">
          {conversations.map((conversation) => {
            const me = conversation.participants.find((p) => p.userId === user.id);
            const other = conversation.participants.find((p) => p.userId !== user.id);
            if (!other) return null;
            const profile = other.user.coachProfile ?? other.user.playerProfile;
            const last = conversation.messages[0];
            const unread =
              !!last && last.senderUserId !== user.id && (!me?.lastReadAt || last.createdAt > me.lastReadAt);
            return (
              <li key={conversation.id}>
                <Link href={`/messages/${conversation.id}`} className="group flex items-center gap-4 px-5 py-4 hover:bg-socal-mist">
                  <Disc photoUrl={profile?.photoUrl} initials={initials(profile)} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="truncate text-lg font-semibold group-hover:text-socal-blue">
                        {memberName(other.user)}
                      </span>
                      {last && <span className="shrink-0 text-sm text-socal-slate">{formatDay(last.createdAt)}</span>}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className={`truncate ${unread ? 'font-semibold' : 'text-socal-slate'}`}>
                        {last ? `${last.senderUserId === user.id ? 'You: ' : ''}${last.body}` : 'No messages yet'}
                      </span>
                      {unread && (
                        <span className="ml-auto h-2.5 w-2.5 shrink-0 rounded-full bg-socal-red">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      </div>
    </>
  );
}
