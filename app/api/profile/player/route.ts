import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { playerSchema } from '@/lib/schemas';

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'PLAYER') {
      return NextResponse.json({ error: 'Sign in to edit your profile.' }, { status: 401 });
    }

    if (!session.user.emailVerified) {
      return NextResponse.json(
        { error: 'Verify your email before editing your profile. Check your inbox for the link.' },
        { status: 403 }
      );
    }

    const parsed = playerSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'One of the fields is too long.' }, { status: 400 });
    }

    await prisma.playerProfile.update({
      where: { userId: session.user.id },
      data: parsed.data,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error updating player profile:', error);
    return NextResponse.json({ error: 'Your changes were not saved. Try again.' }, { status: 500 });
  }
}
