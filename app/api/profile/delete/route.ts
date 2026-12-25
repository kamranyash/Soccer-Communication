import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // The account that signed in, never just the child a parent has open.
    const userId = session.user.accountId;

    // Delete the user (cascades will handle related data)
    // This will automatically delete:
    // - PlayerProfile or CoachProfile
    // - A parent's children, and everything of theirs
    // - Messages, Conversations, Favorites, Reports, Activity
    // - Accounts, Sessions, VerificationTokens
    // - MediaAssets associated with the user
    await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Error deleting account:', error);
    return NextResponse.json(
      { error: 'Failed to delete account' },
      { status: 500 }
    );
  }
}

