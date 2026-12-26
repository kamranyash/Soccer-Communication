import 'server-only';
import { Resend } from 'resend';
import { newCoachEmail, newReportEmail } from './account-emails';
import { APPROVAL, isApproved } from './approval';
import { prisma } from './db';
import { fullName, shortName } from './format';
import { tooMany } from './rate-limit';

type Mail = { subject: string; html: string; text: string };

const WAIT_MS = 5000;

/**
 * Emails everyone who may open /admin. Whatever goes wrong here, the sign-up or report that set it off
 * still counts, and /admin shows it either way.
 */
async function tellAdmins(kind: 'coachEmail' | 'reportEmail', write: () => Promise<Mail | null>) {
  try {
    const { RESEND_API_KEY, EMAIL_FROM } = process.env;
    if (!RESEND_API_KEY || !EMAIL_FROM) throw new Error('Email disabled: missing RESEND_API_KEY or EMAIL_FROM');
    const mail = await write();
    if (!mail) return;
    const admins = await prisma.admin.findMany({
      where: { user: { emailVerified: { not: null } } },
      select: { user: { select: { email: true } } },
      orderBy: { createdAt: 'asc' },
    });
    const to = admins.flatMap(({ user }) => user.email ?? []);
    if (!to.length || (await tooMany(kind, 'admins'))) return;
    const { error } = await Promise.race([
      new Resend(RESEND_API_KEY).emails.send({ from: EMAIL_FROM, to, ...mail }),
      // Someone is waiting for their page while this sends.
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Resend took too long')), WAIT_MS)),
    ]);
    if (error) throw error;
  } catch (error) {
    const { name, message } = error as Error;
    console.error('[admin email] Not sent:', name, message);
  }
}

/** A coach is ready to be looked at once their email is verified. Before that it could be anyone's address. */
export const tellAboutCoach = (userId: string) =>
  tellAdmins('coachEmail', async () => {
    const user = await prisma.user.findFirst({
      where: { id: userId, role: 'COACH', emailVerified: { not: null } },
      select: { ...APPROVAL, email: true, coachProfile: { select: { approvedAt: true, firstName: true, lastName: true, club: true, region: true } } },
    });
    if (!user || isApproved(user)) return null;
    const { coachProfile: coach, email } = user;
    return newCoachEmail({ id: userId, name: fullName(coach, ''), club: coach?.club, region: coach?.region, email });
  });

/** Says who and why. What the person wrote stays on /admin, and so do players' last names. */
export const tellAboutReport = (reportId: string) =>
  tellAdmins('reportEmail', async () => {
    const report = await prisma.report.findUnique({ where: { id: reportId }, select: { reason: true, targetId: true, targetType: true } });
    if (!report) return null;
    const name = { firstName: true, lastName: true };
    const target = await prisma.user.findUnique({
      where: { id: report.targetId },
      select: { coachProfile: { select: name }, playerProfile: { select: name } },
    });
    const who = report.targetType === 'coach' ? fullName(target?.coachProfile, '') : shortName(target?.playerProfile, '');
    return newReportEmail({ why: report.reason.split('\n')[0], who, type: report.targetType });
  });
