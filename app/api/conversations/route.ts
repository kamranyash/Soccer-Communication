import { NextRequest } from 'next/server';
import { Refusal, requireMember, respond } from '@/lib/api';
import { openConversation } from '@/lib/conversations';

export const POST = (req: NextRequest) =>
  respond(async () => {
    const user = await requireMember();
    const { otherUserId } = await req.json().catch(() => ({}));
    if (typeof otherUserId !== 'string' || otherUserId === user.id) {
      throw new Refusal(400, 'Choose someone to message.');
    }
    if (user.children?.some((c) => c.id === otherUserId)) throw new Refusal(400, 'That’s your own child.');
    const id = await openConversation(user.id, otherUserId);
    if (!id) throw new Refusal(404, 'This person can’t be messaged right now.');
    return { id };
  });
