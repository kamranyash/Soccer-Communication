import 'server-only';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import type { z } from 'zod';
import { WAIT_FIRST } from './approval';
import { authOptions } from './auth';
import { Refusal } from './refusal';

export { Refusal };

export const VERIFY_FIRST = 'Verify your email first. Check your inbox for the link.';
export const CHILD_GONE = 'That child’s profile was removed. Reload this page.';

/** The signed-in, verified person making the request. For a parent, the child the page was showing. */
export async function requireMember(coachOnly = false) {
  const user = (await getServerSession(authOptions))?.user;
  if (!user) throw new Refusal(401, 'Sign in first.');
  if (user.role === 'VISITOR') throw new Refusal(403, 'Finish signing up first.');
  if (user.role === 'PARENT') throw new Refusal(403, user.children?.length ? CHILD_GONE : 'Add your child first.');
  if (coachOnly && user.role !== 'COACH') throw new Refusal(403, 'Only coaches can do this.');
  if (!user.emailVerified) throw new Refusal(403, VERIFY_FIRST);
  return user;
}

/** A member who may deal with players, so not a coach who's waiting for approval. */
export async function requireApproved() {
  const user = await requireMember();
  if (!user.approved) throw new Refusal(403, WAIT_FIRST);
  return user;
}

/** The signed-in parent making the request, whichever child they have open. */
export async function requireParent() {
  const user = (await getServerSession(authOptions))?.user;
  if (!user) throw new Refusal(401, 'Sign in first.');
  if (!user.children) throw new Refusal(403, 'Only a parent’s account can do this.');
  return { ...user, children: user.children };
}

export async function readBody<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<z.output<T>> {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new Refusal(400, parsed.error.issues[0].message);
  return parsed.data;
}

/** Runs a route and turns whatever goes wrong into an answer. */
export async function respond(run: () => Promise<Record<string, unknown> | void>) {
  try {
    return NextResponse.json((await run()) ?? { ok: true });
  } catch (error) {
    if (error instanceof Refusal) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('Request failed:', error);
    return NextResponse.json({ error: 'That didn’t work. Try again in a few minutes.' }, { status: 500 });
  }
}
