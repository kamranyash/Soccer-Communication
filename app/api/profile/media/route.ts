import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { CHILD_GONE } from '@/lib/api';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { MAX_LINKS, readLink } from '@/lib/links';

const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

async function editor() {
  const user = (await getServerSession(authOptions))?.user;
  if (user?.role === 'PARENT') return refuse(CHILD_GONE, 403);
  if (!user || (user.role !== 'PLAYER' && user.role !== 'COACH')) return refuse('Sign in to edit your profile.', 401);
  if (!user.emailVerified) return refuse('Verify your email before editing your profile.', 403);
  return user;
}

const linkSchema = z.object({ url: z.string().min(1).max(1000), title: z.string().trim().max(120).nullish() });

/** Adds a link: game footage for a player, anything about the team for a coach. */
export async function POST(req: NextRequest) {
  try {
    const user = await editor();
    if (user instanceof NextResponse) return user;
    const isPlayer = user.role === 'PLAYER';

    const parsed = linkSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return refuse('Paste a link first.', 400);
    const link = readLink(parsed.data.url, { videoOnly: isPlayer });
    if ('error' in link) return refuse(link.error, 400);

    const where = { userId: user.id };
    const profile = isPlayer
      ? await prisma.playerProfile.findUnique({ where, select: { id: true } })
      : await prisma.coachProfile.findUnique({ where, select: { id: true } });
    if (!profile) return refuse('Profile not found.', 404);

    const saved = await prisma.mediaAsset.findMany({ where: { userId: user.id, type: 'LINK' }, select: { url: true } });
    if (saved.some((m) => m.url === link.url)) return refuse('That link is already on your profile.', 409);
    if (saved.length >= MAX_LINKS) return refuse(`You can have ${MAX_LINKS} links. Remove one first.`, 400);

    const { id } = await prisma.mediaAsset.create({
      data: {
        userId: user.id,
        ...(isPlayer ? { playerProfileId: profile.id } : { coachProfileId: profile.id }),
        profileType: isPlayer ? 'player' : 'coach',
        type: 'LINK',
        url: link.url,
        caption: parsed.data.title || null,
      },
      select: { id: true },
    });
    return NextResponse.json({ id });
  } catch (error) {
    console.error('Error adding link:', error);
    return refuse('The link was not saved. Try again.', 500);
  }
}

/** Removes one of your own links or clips. */
export async function DELETE(req: NextRequest) {
  try {
    const user = await editor();
    if (user instanceof NextResponse) return user;

    const { id } = await req.json().catch(() => ({ id: null }));
    const media =
      typeof id === 'string'
        ? await prisma.mediaAsset.findFirst({ where: { id, userId: user.id }, select: { id: true, type: true, url: true } })
        : null;
    if (!media) return refuse('That was already removed.', 404);
    await prisma.mediaAsset.delete({ where: { id: media.id } });

    const clip = media.type === 'VIDEO' && media.url.match(/\/video\/upload\/(?:v\d+\/)?(profile-videos\/[^.?]+)\./);
    if (clip && process.env.CLOUDINARY_API_SECRET) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
      // The profile no longer shows it either way, so a failure here is only worth a log line.
      await cloudinary.uploader
        .destroy(clip[1], { resource_type: 'video', invalidate: true })
        .catch((error) => console.error('Clip file not deleted:', error));
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error removing media:', error);
    return refuse('It was not removed. Try again.', 500);
  }
}
