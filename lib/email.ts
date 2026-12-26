import { prisma } from './db';
import crypto from 'crypto';
import { Resend } from 'resend';
import { resetEmail, verifyEmail } from './account-emails';
import { tellAboutCoach } from './admin-email';
import { appUrl } from './site';

export async function generateVerificationToken(userId: string) {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  // Delete any existing tokens for this user
  await prisma.verificationToken.deleteMany({ where: { userId } });

  // Create new token
  await prisma.verificationToken.create({
    data: {
      identifier: userId,
      token,
      expires,
      userId,
    },
  });

  return token;
}

export async function sendVerificationEmail(email: string, token: string) {
  const verificationUrl = `${appUrl()}/api/auth/verify-email?token=${token}`;

  if (!process.env.RESEND_API_KEY) {
    console.error('[verify] Missing RESEND_API_KEY');
    throw new Error('Email disabled: missing RESEND_API_KEY');
  }
  if (!process.env.EMAIL_FROM) {
    console.error('[verify] Missing EMAIL_FROM');
    throw new Error('Email disabled: missing EMAIL_FROM');
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const result = await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: email,
      ...verifyEmail(verificationUrl),
    });

    if (result.error) throw result.error;
    return result;
  } catch (error: any) {
    console.error('[verify] Error sending verification email', {
      message: error?.message,
      name: error?.name,
      status: error?.status,
      body: error?.response?.data || error
    });
    throw error;
  }
}

export async function verifyToken(token: string) {
  const verificationToken = await prisma.verificationToken.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!verificationToken) {
    return null;
  }

  if (verificationToken.expires < new Date()) {
    await prisma.verificationToken.delete({
      where: { token: verificationToken.token },
    });
    return null;
  }

  // A parent's children are verified with them.
  const { userId } = verificationToken;
  const { count } = await prisma.user.updateMany({
    where: { emailVerified: null, OR: [{ id: userId }, { parentId: userId }] },
    data: { emailVerified: new Date() },
  });

  // Remove the used verification token
  await prisma.verificationToken.delete({
    where: { token },
  });
  // Only the first time, not for someone who was verified already.
  if (count) await tellAboutCoach(userId);

  return verificationToken.user;
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  if (!process.env.RESEND_API_KEY) {
    console.error('[reset] Missing RESEND_API_KEY');
    throw new Error('Email disabled: missing RESEND_API_KEY');
  }
  if (!process.env.EMAIL_FROM) {
    console.error('[reset] Missing EMAIL_FROM');
    throw new Error('Email disabled: missing EMAIL_FROM');
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const result = await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: email,
      ...resetEmail(resetUrl),
    });

    if (result.error) throw result.error;
    return result;
  } catch (error: any) {
    console.error('[reset] Error sending password reset email', {
      message: error?.message,
      name: error?.name,
      status: error?.status,
      body: error?.response?.data || error
    });
    throw error;
  }
}
