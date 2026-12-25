import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { parsePacific } from '@/lib/format';
import { postSchema } from '@/lib/schemas';

type Context = { params: Promise<{ postId: string }> };

const notYours = () =>
  NextResponse.json({ error: 'This post no longer exists or belongs to another coach.' }, { status: 404 });

async function coachId() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === 'COACH' ? session.user.id : null;
}

export async function PUT(req: NextRequest, { params }: Context) {
  try {
    const coachUserId = await coachId();
    if (!coachUserId) {
      return NextResponse.json({ error: 'Sign in as a coach to edit posts.' }, { status: 401 });
    }

    const parsed = postSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { date, ...fields } = parsed.data;
    const { count } = await prisma.post.updateMany({
      where: { id: (await params).postId, coachUserId },
      data: { ...fields, date: parsePacific(date) },
    });

    return count ? NextResponse.json({ ok: true }) : notYours();
  } catch (error) {
    console.error('Error updating post:', error);
    return NextResponse.json({ error: 'Your changes were not saved. Try again.' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Context) {
  try {
    const coachUserId = await coachId();
    if (!coachUserId) {
      return NextResponse.json({ error: 'Sign in as a coach to delete posts.' }, { status: 401 });
    }

    const { count } = await prisma.post.deleteMany({ where: { id: (await params).postId, coachUserId } });

    return count ? NextResponse.json({ ok: true }) : notYours();
  } catch (error) {
    console.error('Error deleting post:', error);
    return NextResponse.json({ error: 'The post was not deleted. Try again.' }, { status: 500 });
  }
}
