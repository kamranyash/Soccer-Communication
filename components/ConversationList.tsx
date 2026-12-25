import Link from 'next/link';
import Disc from './Disc';
import { formatDay, initials, memberName } from '@/lib/format';
import type { listConversations } from '@/lib/queries';

type Conversation = Awaited<ReturnType<typeof listConversations>>[number];

/** The newest message is someone else's and came after the last look. */
export function isUnread({ participants, messages: [last] }: Conversation, userId: string) {
  const me = participants.find((p) => p.userId === userId);
  return !!last && last.senderUserId !== userId && (!me?.lastReadAt || last.createdAt > me.lastReadAt);
}

export default function ConversationList({
  conversations,
  userId,
  className = '',
}: {
  conversations: Conversation[];
  userId: string;
  className?: string;
}) {
  return (
    <ul className={`divide-y divide-socal-line border-y border-socal-line ${className}`}>
      {conversations.map((conversation) => {
        const other = conversation.participants.find((p) => p.userId !== userId);
        if (!other) return null;
        const profile = other.user.coachProfile ?? other.user.playerProfile;
        const last = conversation.messages[0];
        const unread = isUnread(conversation, userId);
        return (
          <li key={conversation.id}>
            <Link href={`/profile/messages/${conversation.id}`} className="group -mx-3 flex items-center gap-4 rounded-md px-3 py-4 hover:bg-socal-mist">
              <Disc photoUrl={profile?.photoUrl} initials={initials(profile)} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="truncate text-lg font-semibold group-hover:text-socal-blue">{memberName(other.user)}</span>
                  {last && <span className="shrink-0 text-sm text-socal-slate">{formatDay(last.createdAt)}</span>}
                </span>
                <span className="flex items-center gap-2">
                  <span className={`truncate ${unread ? 'font-semibold' : 'text-socal-slate'}`}>
                    {last && conversation.locked ? 'Opens once you’re approved' : last ? `${last.senderUserId === userId ? 'You: ' : ''}${last.body}` : 'No messages yet'}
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
  );
}
