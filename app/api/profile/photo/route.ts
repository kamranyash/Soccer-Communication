import { randomUUID } from 'crypto';
import { NextRequest } from 'next/server';
import { Refusal, requireMember, respond } from '@/lib/api';
import { prisma } from '@/lib/db';

/** The page crops and shrinks photos to about 60 KB before sending them. */
const MAX_BYTES = 800 * 1024;

const setPhotoUrl = (user: { id: string; role: string }, photoUrl: string | null) =>
  user.role === 'COACH'
    ? prisma.coachProfile.update({ where: { userId: user.id }, data: { photoUrl } })
    : prisma.playerProfile.update({ where: { userId: user.id }, data: { photoUrl } });

export const PUT = (req: NextRequest) =>
  respond(async () => {
    const user = await requireMember();
    const data = Buffer.from(await req.arrayBuffer());
    if (data.length > MAX_BYTES) throw new Refusal(413, 'That photo is too large.');
    const isJpeg = data.length > 500 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
    if (!isJpeg) throw new Refusal(400, 'That isn’t a photo we can use. Try a JPG or PNG.');

    // A new address each time, so nobody keeps seeing the old picture.
    const id = randomUUID();
    const photoUrl = `/api/photo/${id}`;
    await prisma.$transaction([
      prisma.profilePhoto.deleteMany({ where: { userId: user.id } }),
      prisma.profilePhoto.create({ data: { id, userId: user.id, data } }),
      setPhotoUrl(user, photoUrl),
    ]);
    return { photoUrl };
  });

export const DELETE = () =>
  respond(async () => {
    const user = await requireMember();
    await prisma.$transaction([prisma.profilePhoto.deleteMany({ where: { userId: user.id } }), setPhotoUrl(user, null)]);
  });
