import { Refusal } from './api';
import { parsePacific } from './format';

const MINUTE = 60 * 1000;

/** Works out when a game runs. `current` is the start it already has, when it's being edited. */
export function pickupTimes(
  { when, startsAt, minutes }: { when: 'now' | 'later'; startsAt: string | null; minutes: number },
  current?: Date
) {
  const now = Date.now();
  const start = when === 'now' ? new Date(now) : parsePacific(startsAt);
  if (!start) throw new Refusal(400, 'Choose a day and time.');
  // The form only holds minutes, so an unchanged start comes back without its seconds.
  const unchanged = !!current && Math.abs(start.getTime() - current.getTime()) < MINUTE;
  if (!unchanged && start.getTime() < now - 30 * MINUTE) throw new Refusal(400, 'That time has already passed.');
  if (start.getTime() > now + 30 * 24 * 60 * MINUTE) throw new Refusal(400, 'Pick a day in the next 30 days.');
  const endsAt = new Date(start.getTime() + minutes * MINUTE);
  if (endsAt.getTime() <= now) throw new Refusal(400, 'That game would already be over.');
  return { startsAt: start, endsAt };
}
