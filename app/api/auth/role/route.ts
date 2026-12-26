import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { tellAboutCoach } from '@/lib/admin-email';
import { checkAge } from '@/lib/age';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { newChild } from '@/lib/family';
import { childSchema, roleSchema } from '@/lib/schemas';

/** Sets the role of someone who signed up with Google, once, and makes their profile, or their child's. */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = roleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Choose player, parent or coach.' }, { status: 400 });
    }
    const { role, position, club, ...profile } = parsed.data;
    const child = role === 'PARENT' ? childSchema.safeParse(body) : null;
    if (child && !child.success) {
      return NextResponse.json({ error: child.error.issues[0].message }, { status: 400 });
    }
    const { accountId: userId, emailVerified } = session.user;
    const refused = role === 'PLAYER' && session.user.role === 'VISITOR' && (await checkAge(body.birthDate));
    if (refused) {
      // Google just gave us a child's email address, so let go of it. Nothing hangs on this account yet.
      if (refused.status === 403) await prisma.user.deleteMany({ where: { id: userId, role: 'VISITOR', admin: null } });
      return refused;
    }

    const done = await prisma.$transaction(async (tx) => {
      const { count } = await tx.user.updateMany({ where: { id: userId, role: 'VISITOR' }, data: { role } });
      if (!count) return false;
      if (child) await tx.user.create({ data: { ...newChild(child.data, emailVerified), parentId: userId } });
      else if (role === 'PLAYER') await tx.playerProfile.create({ data: { userId, position, ...profile } });
      else await tx.coachProfile.create({ data: { userId, club, ...profile } });
      return true;
    });

    if (done && role === 'COACH') await tellAboutCoach(userId);
    return done
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: 'This account already has a profile.' }, { status: 409 });
  } catch (error) {
    console.error('Error choosing a role:', error);
    return NextResponse.json({ error: 'Your profile was not created. Try again.' }, { status: 500 });
  }
}
