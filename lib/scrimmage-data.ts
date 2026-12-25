import { Refusal } from './api';
import { formatDayTime, parsePacific, scrimmageTitle } from './format';

/** Turns the form's date into a real one and refuses one that has passed. */
export function scrimmageDate(value: string | null) {
  if (!value) return null;
  const date = parsePacific(value);
  if (!date) throw new Refusal(400, 'That date doesn’t look right.');
  if (date.getTime() < Date.now()) throw new Refusal(400, 'That date has already passed.');
  return date;
}

/** "U14 boys, ECRL, Saturday, January 9, 2027 at 9:00 AM, Great Park, Irvine" for a message. */
export const scrimmageSummary = (s: {
  ageGroup: string;
  gender: string;
  level: string;
  date: Date | null;
  place: string | null;
}) => [scrimmageTitle(s), s.date ? formatDayTime(s.date) : 'date to be set', s.place ?? 'field to be set'].join(', ');
