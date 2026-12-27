import { NextRequest } from 'next/server';
import { z } from 'zod';
import { CHILD_GONE, readBody, Refusal, respond } from '@/lib/api';
import { addPlay } from '@/lib/play';
import { getSession } from '@/lib/session';

const count = z.number().int().min(0).max(50);
const shots = z.object({ goals: count, saves: count, best: count });

/** Saves the shots someone just took at the bear. It's only a game, so a verified email isn't needed. */
export const POST = (req: NextRequest) =>
  respond(async () => {
    const user = (await getSession())?.user;
    if (!user) throw new Refusal(401, 'Sign in first.');
    if (user.role !== 'PLAYER' && user.role !== 'COACH') throw new Refusal(403, CHILD_GONE);
    await addPlay(user.id, await readBody(req, shots));
  });
