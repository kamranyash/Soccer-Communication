import { NextRequest } from 'next/server';
import { Refusal, requireMember, respond } from '@/lib/api';
import { openConversation, UNREACHABLE, whyNot } from '@/lib/conversations';
import { limit } from '@/lib/rate-limit';

export const POST = (req: NextRequest) =>
  respond(async () => {
    const user = await requireMember();
    const { otherUserId } = await req.json().catch(() => ({}));
    if (typeof otherUserId !== 'string' || otherUserId === user.id) {
      throw new Refusal(400, 'Choose someone to message.');
    }
    if (user.children?.some((c) => c.id === otherUserId)) throw new Refusal(400, 'That’s your own child.');
    const reason = await whyNot(user.id, otherUserId);
    if (reason) throw new Refusal(reason === UNREACHABLE ? 404 : 403, reason);
    const id = await openConversation(user.id, otherUserId, {
      beforeNew: () => limit('conversation', user.accountId, 'You’ve started a lot of conversations today. Try again tomorrow.'),
    });
    if (!id) throw new Refusal(404, UNREACHABLE);
    return { id };
  });
