import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { generateVerificationToken, sendVerificationEmail } from '@/lib/email';
import { z } from 'zod';
import { checkAge } from '@/lib/age';
import { newChild } from '@/lib/family';
import { POSITION_NAMES, REGION_NAMES } from '@/lib/options';
import { callerPlace, tooMany } from '@/lib/rate-limit';
import { childSchema } from '@/lib/schemas';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['PLAYER', 'COACH', 'PARENT']),
  region: z.enum(REGION_NAMES as [string, ...string[]]).optional().or(z.literal('')),
  position: z.enum(POSITION_NAMES as [string, ...string[]]).optional().or(z.literal('')),
  club: z.string().trim().max(120).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a valid email and a password of at least 8 characters.' },
        { status: 400 }
      );
    }
    const { email, password, role, region, position, club } = parsed.data;
    const refused = role === 'PLAYER' && (await checkAge(body.birthDate));
    if (refused) return refused;
    const child = role === 'PARENT' ? childSchema.safeParse(body) : null;
    if (child && !child.success) {
      return NextResponse.json({ error: child.error.issues[0].message }, { status: 400 });
    }

    if (await tooMany('signUp', await callerPlace())) {
      return NextResponse.json({ error: 'A lot of accounts were just made from your internet connection. Try again in an hour.' }, { status: 429 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Sign in instead.' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        ...(child && { children: { create: newChild(child.data, null) } }),
      },
    });

    // Create profile based on role
    if (role === 'PLAYER') {
      await prisma.playerProfile.create({
        data: { userId: user.id, region: region || null, position: position || null },
      });
    } else if (role === 'COACH') {
      await prisma.coachProfile.create({
        data: { userId: user.id, region: region || null, club: club || null },
      });
    }

    // Generate verification token
    const token = await generateVerificationToken(user.id);
    try {
      await sendVerificationEmail(email, token);
    } catch (error) {
      // Without the email the account can never be verified, and the address
      // would be stuck as "already exists". Undo it so they can try again.
      await prisma.user.delete({ where: { id: user.id } });
      throw error;
    }

    return NextResponse.json({
      message: 'User created. Please check your email to verify your account.',
      userId: user.id,
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'We could not create your account. Try again in a few minutes.' },
      { status: 500 }
    );
  }
}

