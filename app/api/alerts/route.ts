import { NextRequest } from 'next/server';
import { turnOff, turnOn } from '@/lib/alerts';
import { readBody, Refusal, requireMember, respond } from '@/lib/api';
import { alertSchema } from '@/lib/schemas';

async function requirePlayer() {
  const user = await requireMember();
  if (user.role !== 'PLAYER') throw new Refusal(403, 'Tryout emails are for players and parents.');
  return user;
}

/** Turns on emails about new tryouts for this player, or changes what they're about. */
export const PUT = (req: NextRequest) =>
  respond(async () => {
    const { id } = await requirePlayer();
    await turnOn(id, await readBody(req, alertSchema));
  });

export const DELETE = () =>
  respond(async () => {
    await turnOff((await requirePlayer()).id);
  });
