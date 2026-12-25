import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { roleSchema } from '@/lib/schemas';

/** Sets the role of someone who signed up with Google, once, and makes their profile. */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
    }

    const parsed = roleSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Choose player or coach.' }, { status: 400 });
    }
    const { role, position, club, ...profile } = parsed.data;
    const userId = session.user.id;

    const done = await prisma.$transaction(async (tx) => {
      const { count } = await tx.user.updateMany({ where: { id: userId, role: 'VISITOR' }, data: { role } });
      if (!count) return false;
      if (role === 'PLAYER') await tx.playerProfile.create({ data: { userId, position, ...profile } });
      else await tx.coachProfile.create({ data: { userId, club, ...profile } });
      return true;
    });

    return done
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: 'This account already has a profile.' }, { status: 409 });
  } catch (error) {
    console.error('Error choosing a role:', error);
    return NextResponse.json({ error: 'Your profile was not created. Try again.' }, { status: 500 });
  }
}
