import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { generateVerificationToken, sendVerificationEmail } from '@/lib/email';

const DAY = 24 * 60 * 60 * 1000;
const WAIT = 60 * 1000;

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
    }
    if (session.user.emailVerified) {
      return NextResponse.json({ message: 'Your email is already verified. Reload the page.' });
    }

    // Links last 24 hours, so the newest one's expiry says when it was sent.
    const recent = await prisma.verificationToken.findFirst({
      where: { userId: session.user.accountId, expires: { gt: new Date(Date.now() + DAY - WAIT) } },
    });
    if (recent) {
      return NextResponse.json({ error: 'We just sent one. Wait a minute, then try again.' }, { status: 429 });
    }

    const token = await generateVerificationToken(session.user.accountId);
    await sendVerificationEmail(session.user.email, token);
    return NextResponse.json({ message: `Sent to ${session.user.email}. Check spam if it isn't in your inbox.` });
  } catch (error) {
    console.error('Error resending verification email:', error);
    return NextResponse.json({ error: 'The email did not send. Try again in a few minutes.' }, { status: 500 });
  }
}
