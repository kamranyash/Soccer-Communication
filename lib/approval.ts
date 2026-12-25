import type { Prisma } from '@prisma/client';

/**
 * New coaches wait until the owner approves them on /admin. Until then they see players the way visitors
 * do, and can't write to them or read what they wrote.
 */

/** What has to be read about someone to know if they're approved. */
export const APPROVAL = {
  role: true,
  admin: { select: { userId: true } },
  coachProfile: { select: { approvedAt: true } },
} satisfies Prisma.UserSelect;

export const isApproved = (user: Prisma.UserGetPayload<{ select: typeof APPROVAL }>) =>
  user.role !== 'COACH' || !!user.coachProfile?.approvedAt || !!user.admin;

export const WAIT_FIRST = 'We check every new coach before they can see or message players. This opens up once you’re approved.';
