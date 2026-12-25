import { NextResponse } from 'next/server';
import { z } from 'zod';
import { count, isBot } from '@/lib/tally';

export const dynamic = 'force-dynamic';

const hit = z.object({
  path: z.string().startsWith('/').max(200),
  visit: z.object({ host: z.string().max(200), tag: z.string().max(40), phone: z.boolean() }).optional(),
});

/** Always answers the same way: the page doesn't wait for it, and there is nothing to tell. */
export async function POST(req: Request) {
  const done = new NextResponse(null, { status: 204 });
  const origin = req.headers.get('origin');
  const ours = !!origin && URL.canParse(origin) && new URL(origin).host === req.headers.get('host');
  if (!ours || isBot(req.headers.get('user-agent'))) return done;
  try {
    const parsed = hit.safeParse(JSON.parse(await req.text()));
    if (parsed.success) await count(parsed.data);
  } catch (error) {
    // A missed count matters less than a broken page.
    console.error('Could not count a visit:', error);
  }
  return done;
}
