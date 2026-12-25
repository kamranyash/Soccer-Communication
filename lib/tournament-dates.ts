import { formatMonth, formatDate, formatWeekday, parsePacific } from './format';

/** Tournament days are plain dates ("2027-02-13"), because hosts rarely give times this early. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());

export const dayOf = (day: string) => parsePacific(`${day}T12:00`)!;

/** "Sat, Feb 13 to Mon, Feb 15" */
export function daysLabel(starts: string, ends: string) {
  const label = (day: string) => `${formatWeekday(dayOf(day))}, ${formatMonth(dayOf(day))} ${formatDate(dayOf(day))}`;
  return starts === ends ? label(starts) : `${label(starts)} to ${label(ends)}`;
}

/** "U8 to U19, boys and girls", as far as the host has said. */
export function whoFor({ ages, gender }: { ages: string[] | null; gender: string | null }) {
  const range = ages?.length ? (ages.length > 1 ? `${ages[0]} to ${ages[ages.length - 1]}` : ages[0]) : '';
  return [range, range ? gender?.toLowerCase() : gender].filter(Boolean).join(', ');
}
