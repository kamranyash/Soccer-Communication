import { isAdmin } from '@/lib/admin';
import { Refusal, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { initials } from '@/lib/format';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** Menus ask for this every half minute, so it only writes down a visit every ten. */
const saveVisit = (id: string) => prisma.$executeRaw`
  UPDATE "User" SET "lastSeenAt" = (now() AT TIME ZONE 'UTC')
  WHERE "id" = ${id} AND ("lastSeenAt" IS NULL OR "lastSeenAt" < (now() AT TIME ZONE 'UTC') - interval '10 minutes')`;

const face = { select: { photoUrl: true, firstName: true, lastName: true } };

/** What the menu shows about the signed-in person: their picture and how many conversations are unread. */
export const GET = () =>
  respond(async () => {
    const id = (await getSession())?.user?.id;
    if (!id) throw new Refusal(401, 'Sign in first.');
    const [user, places, admin] = await Promise.all([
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
      isAdmin(),
      saveVisit(id),
    ]);
    const profile = user?.coachProfile ?? user?.playerProfile;
    // Unread when the newest message is someone else's and came after the last look.
    const unread = places.filter(({ lastReadAt, conversation: { messages: [last] } }) =>
      last && last.senderUserId !== id && (!lastReadAt || last.createdAt > lastReadAt)
    ).length;
    return { unread, photoUrl: profile?.photoUrl ?? null, initials: initials(profile), ...(admin && { admin }) };
  });
