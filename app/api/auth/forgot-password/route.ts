import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { randomBytes } from 'crypto';
import { sendPasswordResetEmail } from '@/lib/email';
import { callerPlace, tooMany } from '@/lib/rate-limit';
import { appUrl } from '@/lib/site';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (typeof email !== 'string' || !email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Counted whether or not there's such an account, so this doesn't give it away.
    const over = await Promise.all([tooMany('resetEmail', email), tooMany('resetPlace', await callerPlace())]);
    if (over.includes(true)) {
      return NextResponse.json({ error: 'You’ve asked for a few links already. Check your spam folder, or try again in an hour.' }, { status: 429 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Don't reveal if user exists (security best practice)
    if (!user) {
      return NextResponse.json({
        message: 'If an account exists with this email, you will receive a password reset link.',
      });
    }

    // Generate reset token
    const resetToken = randomBytes(32).toString('hex');
    const expires = new Date();
    expires.setHours(expires.getHours() + 1); // Token expires in 1 hour

    // Store reset token (you'll need to add a resetToken field to User model or use a separate table)
    // For now, we'll use the VerificationToken table
    await prisma.verificationToken.upsert({
      where: {
        identifier_token: {
          identifier: email,
          token: resetToken,
        },
      },
      update: {
        token: resetToken,
        expires,
      },
      create: {
        identifier: email,
        token: resetToken,
        expires,
        userId: user.id,
      },
    });

    // Send reset email
    const resetUrl = `${appUrl()}/auth/reset-password?token=${resetToken}`;
    await sendPasswordResetEmail(email, resetUrl);

    return NextResponse.json({
      message: 'If an account exists with this email, you will receive a password reset link.',
    });
  } catch (error) {
    console.error('Error sending password reset:', error);
    return NextResponse.json(
      { error: 'Failed to send reset email' },
      { status: 500 }
    );
  }
}

