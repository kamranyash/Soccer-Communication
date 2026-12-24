import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!session.user.emailVerified) {
      return NextResponse.json(
        { error: 'Verify your email to send messages. Check your inbox for the link.' },
        { status: 403 }
      );
    }

    const { otherUserId } = await req.json();
    if (typeof otherUserId !== 'string' || otherUserId === session.user.id) {
      return NextResponse.json({ error: 'Choose someone to message.' }, { status: 400 });
    }

    // Check if conversation already exists between these two users
    const existing = await prisma.conversation.findFirst({
      where: {
        AND: [
          {
            participants: {
              some: {
                userId: session.user.id,
              },
            },
          },
          {
            participants: {
              some: {
                userId: otherUserId,
              },
            },
          },
        ],
      },
      include: {
        participants: true,
      },
    });

    if (existing) {
      // Verify it has exactly 2 participants (no group chats)
      if (existing.participants.length === 2) {
        return NextResponse.json(existing);
      }
    }

    // Someone who hid their profile can only be reached in threads they already have.
    const listed = { isPublic: true };
    const other = await prisma.user.findFirst({
      where: {
        id: otherUserId,
        emailVerified: { not: null },
        OR: [{ playerProfile: listed }, { coachProfile: listed }],
      },
      select: { id: true },
    });
    if (!other) {
      return NextResponse.json({ error: 'This person can’t be messaged right now.' }, { status: 404 });
    }

    // Create new conversation
    const conversation = await prisma.conversation.create({
      data: {
        participants: {
          create: [
            { userId: session.user.id },
            { userId: otherUserId },
          ],
        },
      },
    });

    return NextResponse.json(conversation);
  } catch (error) {
    console.error('Error creating conversation:', error);
    return NextResponse.json(
      { error: 'Failed to create conversation' },
      { status: 500 }
    );
  }
}

