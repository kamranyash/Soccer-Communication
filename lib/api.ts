import 'server-only';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import type { z } from 'zod';
import { authOptions } from './auth';

/** Thrown anywhere in a route to answer with a message worth showing. */
export class Refusal extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

/** The signed-in, verified person making the request. */
export async function requireMember(coachOnly = false) {
  const user = (await getServerSession(authOptions))?.user;
  if (!user) throw new Refusal(401, 'Sign in first.');
  if (user.role === 'VISITOR') throw new Refusal(403, 'Finish signing up first.');
  if (coachOnly && user.role !== 'COACH') throw new Refusal(403, 'Only coaches can do this.');
  if (!user.emailVerified) throw new Refusal(403, 'Verify your email first. Check your inbox for the link.');
  return user;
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
