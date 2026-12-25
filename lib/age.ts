import 'server-only';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { today } from './tournament-dates';

/**
 * Players under 13 have to be signed up by a parent. The birth date is only used to work that out. It's
 * never saved, and neither is anything else from a form that turns out to be from someone under 13.
 */
const MIN_AGE = 13;

/** Stays in the browser for a day, so a refused date can't just be swapped for another. */
const COOKIE = 'parent-signs-up';

export const PARENT_SIGNS_UP = 'Players under 13 need a parent to sign them up. Ask yours to fill this in with their own email.';

/** This browser was used to sign up someone under 13 today. */
export const parentHasTo = async () => (await cookies()).has(COOKIE);

/** "2014-05-09", if it's a day that exists and someone alive could be born on. */
function readDay(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  const real = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  return real && value > '1900' && value <= today() ? value : null;
}

/** Why a player can't sign up with this birth date, as an answer ready to send, or null when they can. */
export async function checkAge(birthDate: unknown): Promise<NextResponse | null> {
  if (await parentHasTo()) return tooYoung();
  const born = readDay(birthDate);
  if (!born) return NextResponse.json({ error: 'Enter your birth date.' }, { status: 400 });
  // Dates written this way sort like dates, so there's no time zone to get wrong.
  const [year, ...monthAndDay] = today().split('-');
  return born > [Number(year) - MIN_AGE, ...monthAndDay].join('-') ? tooYoung() : null;
}

function tooYoung() {
  const answer = NextResponse.json({ error: PARENT_SIGNS_UP, needsParent: true }, { status: 403 });
  answer.cookies.set(COOKIE, '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60,
    path: '/',
  });
  return answer;
}
