import { isAdmin } from '@/lib/admin';
import { Refusal, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { initials } from '@/lib/format';
import { ownIds } from '@/lib/family';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** Menus ask for this every half minute, so it only writes down a visit every ten. */
const saveVisit = (id: string) => prisma.$executeRaw`
  UPDATE "User" SET "lastSeenAt" = (now() AT TIME ZONE 'UTC')
  WHERE "id" = ${id} AND ("lastSeenAt" IS NULL OR "lastSeenAt" < (now() AT TIME ZONE 'UTC') - interval '10 minutes')`;

const face = { select: { photoUrl: true, firstName: true, lastName: true } };

/**
 * What the menu shows about the signed-in person: their picture and how many conversations are unread.
 * For a parent, that's the child they have open, and what's unread for any of them.
 */
export const GET = () =>
  respond(async () => {
    const me = (await getSession())?.user;
    if (!me) throw new Refusal(401, 'Sign in first.');
    const { id, accountId, children } = me;
    const [user, places, admin] = await Promise.all([
      prisma.user.findUnique({ where: { id }, select: { playerProfile: face, coachProfile: face } }),
      prisma.conversationParticipant.findMany({
        where: { userId: { in: ownIds(me) }, isBlocked: false },
        select: {
          userId: true,
          lastReadAt: true,
          conversation: {
            select: {
              messages: { orderBy: { createdAt: 'desc' }, take: 1, select: { senderUserId: true, createdAt: true } },
            },
          },
        },
      }),
      isAdmin(),
      saveVisit(accountId),
    ]);
    const profile = user?.coachProfile ?? user?.playerProfile;
    // Unread when the newest message is someone else's and came after the last look.
    const waiting = places.filter(({ userId, lastReadAt, conversation: { messages: [last] } }) =>
      last && last.senderUserId !== userId && (!lastReadAt || last.createdAt > lastReadAt)
    );
    const unreadBy = children?.map((c) => [c.id, waiting.filter((p) => p.userId === c.id).length]);
    return {
      unread: waiting.length,
      photoUrl: profile?.photoUrl ?? null,
      initials: initials(profile),
      ...(unreadBy && { unreadBy: Object.fromEntries(unreadBy) }),
      ...(admin && { admin }),
    };
  });
