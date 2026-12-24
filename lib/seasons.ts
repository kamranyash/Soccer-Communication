import { TRYOUT_AGES } from './options';

/** A season is named by the year it starts in. It turns over on August 1. */
export const currentSeason = (now = new Date()) => now.getFullYear() - (now.getMonth() < 7 ? 1 : 0);
export const seasonName = (year: number) => `${year}/${String((year + 1) % 100).padStart(2, '0')}`;

/** Birth years for an age group: August 1 of the first to July 31 of the second. */
export const birthYears = (age: string, season: number) => {
  const first = season - Number(age.slice(1));
  return [first, first + 1] as const;
};
export const birthRange = (age: string, season: number) => {
  const [from, to] = birthYears(age, season);
  return `Aug ${from} to Jul ${to}`;
};

/** The age group for a birth date (YYYY-MM-DD). Can fall outside U6 to U19. */
export function ageGroupFor(birthDate: string, season: number) {
  const [year, month] = birthDate.split('-').map(Number);
  return season - (month < 8 ? year - 1 : year);
}

/** The first day SOCAL Soccer League clubs may hold tryouts, from the league's tryout policy. */
export const FIRST_TRYOUTS = {
  season: 2027,
  closes: 'June 30, 2027',
  bands: [
    { from: 'U6', to: 'U9', day: 'December 7, 2026' },
    { from: 'U10', to: 'U15', day: 'March 1, 2027' },
    { from: 'U16', to: 'U19', day: 'April 26, 2027' },
  ],
};
export const firstTryout = (age: string) => {
  const at = (a: string) => TRYOUT_AGES.indexOf(a);
  return FIRST_TRYOUTS.bands.find((b) => at(age) >= at(b.from) && at(age) <= at(b.to))!.day;
};

/** U.S. Soccer's small-sided standards, then the full game from U13. */
export const FORMATS = [
  { ages: ['U6', 'U7', 'U8'], players: '4v4, no goalkeeper', ball: 3, time: '4 quarters of 10 minutes', offside: 'No' },
  { ages: ['U9', 'U10'], players: '7v7', ball: 4, time: '2 halves of 25 minutes', offside: 'Yes' },
  { ages: ['U11', 'U12'], players: '9v9', ball: 4, time: '2 halves of 30 minutes', offside: 'Yes' },
  { ages: ['U13', 'U14', 'U15', 'U16', 'U17', 'U18', 'U19'], players: '11v11', ball: 5, time: 'Set by the league', offside: 'Yes' },
];
export const formatFor = (age: string) => FORMATS.find((f) => f.ages.includes(age))!;
