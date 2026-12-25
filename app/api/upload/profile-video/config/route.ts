import { NextResponse } from 'next/server';
import { Refusal, requireMember, respond } from '@/lib/api';

export const dynamic = 'force-dynamic';

/** Where a player's browser sends a clip. */
export async function GET() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  const answer = await respond(async () => {
    const { role } = await requireMember();
    if (role !== 'PLAYER') throw new Refusal(403, 'Only players can upload videos.');
    return { cloudName, uploadPreset };
  });
  // The browser sends the clip through our server instead.
  if (answer.ok && (!cloudName || !uploadPreset)) return NextResponse.json({ error: 'Direct uploads aren’t set up.' }, { status: 501 });
  return answer;
}
