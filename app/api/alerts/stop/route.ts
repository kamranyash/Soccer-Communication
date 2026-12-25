import { NextRequest } from 'next/server';
import { readStop, stopAll } from '@/lib/alerts';
import { Refusal, respond } from '@/lib/api';

/**
 * Stops every tryout email to one address, without signing in. Mail apps call this from their own
 * unsubscribe button. Opening the link only shows a page, because mail scanners open every link.
 */
export const POST = (req: NextRequest) =>
  respond(async () => {
    const { searchParams } = req.nextUrl;
    const accountId = readStop(searchParams.get('who'), searchParams.get('key'));
    if (!accountId) throw new Refusal(400, 'This link doesn’t work. Sign in and turn the emails off on your home page.');
    await stopAll(accountId);
  });
