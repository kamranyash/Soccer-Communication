import { Refusal, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { initials } from '@/lib/format';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

const face = { select: { photoUrl: true, firstName: true, lastName: true } };

/** What the menu shows about the signed-in person: their picture and how many conversations are unread. */
export const GET = () =>
  respond(async () => {
    const id = (await getSession())?.user?.id;
    if (!id) throw new Refusal(401, 'Sign in first.');
    const [user, places] = await Promise.all([
      prisma.user.findUnique({ where: { id }, select: { playerProfile: face, coachProfile: face } }),
      prisma.conversationParticipant.findMany({
        where: { userId: id, isBlocked: false },
        select: {
          lastReadAt: true,
          conversation: {
            select: {
              messages: { orderBy: { createdAt: 'desc' }, take: 1, select: { senderUserId: true, createdAt: true } },
            },
          },
        },
      }),
    ]);
    const profile = user?.coachProfile ?? user?.playerProfile;
    // Unread when the newest message is someone else's and came after the last look.
    const unread = places.filter(({ lastReadAt, conversation: { messages: [last] } }) =>
      last && last.senderUserId !== id && (!lastReadAt || last.createdAt > lastReadAt)
    ).length;
    return { unread, photoUrl: profile?.photoUrl ?? null, initials: initials(profile) };
  });
