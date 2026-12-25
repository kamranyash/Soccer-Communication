import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession, seesPlayers } from '@/lib/session';

const missing = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });

/** Coaches' photos are public. Players are mostly minors, so theirs are only for members who may see players. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const photo = await prisma.profilePhoto.findUnique({
    where: { id: (await params).id },
    select: { data: true, userId: true, user: { select: { role: true } } },
  });
  if (!photo) return missing();
  const open = photo.user.role === 'COACH';
  if (!open) {
    const session = await getSession();
    if (!seesPlayers(session) && session?.user.id !== photo.userId) return missing();
  }
  return new Response(new Uint8Array(photo.data), {
    headers: {
      'Content-Type': 'image/jpeg',
      // Kept for a day, but only by the browser of someone who was allowed to see it.
      'Cache-Control': open ? 'public, max-age=86400' : 'private, max-age=86400',
    },
  });
}
