import { NextRequest } from 'next/server';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { Refusal, requireMember, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { ourClip } from '@/lib/links';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

const MAX_BYTES = 4 * 1024 * 1024; // What fits through our server.

const upload = (bytes: Buffer) =>
  new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'profile-videos', resource_type: 'video' }, (error, result) => (result ? resolve(result) : reject(error)))
      .end(bytes);
  });

/** Adds a clip to a player's profile: the address of one already sent to Cloudinary, or a small file. */
export const POST = (req: NextRequest) =>
  respond(async () => {
    const { id: userId, role } = await requireMember();
    if (role !== 'PLAYER') throw new Refusal(403, 'Only players can upload videos.');
    const profile = await prisma.playerProfile.findUnique({ where: { userId }, select: { id: true } });
    if (!profile) throw new Refusal(404, 'We couldn’t find your player profile.');

    let url: string | null;
    let caption: unknown;
    if (req.headers.get('content-type')?.includes('application/json')) {
      const body = await req.json().catch(() => null);
      url = ourClip(body?.url, process.env.CLOUDINARY_CLOUD_NAME);
      if (!url) throw new Refusal(400, 'That clip isn’t one we can show. Upload it again.');
      caption = body.caption;
    } else {
      const form = await req.formData().catch(() => null);
      const file = form?.get('file');
      if (!(file instanceof File) || !file.size) throw new Refusal(400, 'Choose a video first.');
      if (file.size > MAX_BYTES) throw new Refusal(413, 'That video is too big. Try a shorter one.');
      url = (await upload(Buffer.from(await file.arrayBuffer()))).secure_url;
      caption = form?.get('caption');
    }

    await prisma.mediaAsset.create({
      data: {
        userId,
        playerProfileId: profile.id,
        type: 'VIDEO',
        url,
        caption: (typeof caption === 'string' && caption.trim().slice(0, 200)) || null,
        profileType: 'player',
      },
    });
    return { url };
  });
