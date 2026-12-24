import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { parsePacific } from '@/lib/format';
import { postSchema } from '@/lib/schemas';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'COACH') {
      return NextResponse.json({ error: 'Sign in as a coach to post.' }, { status: 401 });
    }

    if (!session.user.emailVerified) {
      return NextResponse.json(
        { error: 'Verify your email before posting. Check your inbox for the link.' },
        { status: 403 }
      );
    }

    const parsed = postSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { status, date, ...fields } = parsed.data;
    const post = await prisma.post.create({
      data: { ...fields, date: parsePacific(date), coachUserId: session.user.id },
      select: { id: true },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json({ error: 'Your post was not published. Try again.' }, { status: 500 });
  }
}
