import { LEAGUES } from './leagues';
import { TRYOUT_AGES } from './options';
import type { Filters } from './queries';
import { FIRST_TRYOUTS, birthRange, currentSeason, firstTryout, formatFor, seasonName } from './seasons';

/** Tryout pages for one age group, one side of the club, or one league. */
export type Topic = {
  slug: string;
  group: 'age' | 'side' | 'league';
  /** On links. */
  label: string;
  title: string;
  description: string;
  intro: string;
  filters: Filters;
  facts: { label: string; value: string }[];
  source?: { name: string; url: string };
};

const AGE_INTROS: [string[], string][] = [
  [['U6', 'U7', 'U8'], 'The first club teams. Tryouts at this age are usually a relaxed session with small games, and many clubs take beginners.'],
  [['U9', 'U10'], 'Goalkeepers, offside and bigger fields arrive at U9. Most clubs start sorting players into more than one team around now.'],
  [['U11', 'U12'], 'The last two years before the full-size field. Some clubs form teams here that will move into national leagues at U13.'],
  [['U13', 'U14'], 'U13 is the first year of the full-size field, and the first year of ECNL, MLS NEXT and Girls Academy teams.'],
  [['U15', 'U16'], 'High school soccer starts in these years, so ask each club how it handles the high school season.'],
  [['U17', 'U18', 'U19'], 'Rosters at this age change less from year to year. Ask which spots are really open, and what help the club gives with college.'],
];

const ageTopic = (age: string): Topic => {
  const now = currentSeason();
  const next = now + 1;
  const format = formatFor(age);
  return {
    slug: age.toLowerCase(),
    group: 'age',
    label: age,
    title: `${age} soccer tryouts in Southern California`,
    description: `${age} club soccer tryouts in Los Angeles, Orange County, San Diego, the Inland Empire and Ventura. For ${seasonName(next)}, ${age} players are born ${birthRange(age, next)}.`,
    intro: `${age} is for players who turn ${age.slice(1)} during the season, August to July. ${AGE_INTROS.find(([ages]) => ages.includes(age))![1]}`,
    filters: { ageGroup: age, type: 'TRYOUT' },
    facts: [
      { label: `Born, for ${seasonName(next)}`, value: birthRange(age, next) },
      { label: `Born, for ${seasonName(now)}`, value: birthRange(age, now) },
      ...(FIRST_TRYOUTS.season === next ? [{ label: 'SOCAL clubs can start', value: firstTryout(age) }] : []),
      { label: 'Game', value: `${format.players}, size ${format.ball} ball` },
    ],
  };
};

const sideTopic = (side: 'Boys' | 'Girls', leagues: string): Topic => ({
  slug: side.toLowerCase(),
  group: 'side',
  label: side,
  title: `${side} soccer tryouts in Southern California`,
  description: `Upcoming ${side.toLowerCase()} club soccer tryouts from Santa Barbara to San Diego, U6 to U19, with dates, fields and links to each club.`,
  intro: `Tryouts where the club or coach says ${side.toLowerCase()} teams are included. ${leagues}`,
  filters: { gender: side, type: 'TRYOUT' },
  facts: [],
});

export const TOPICS: Topic[] = [
  ...TRYOUT_AGES.map(ageTopic),
  sideTopic('Girls', 'The national leagues for girls here are ECNL and Girls Academy, both from U13.'),
  sideTopic('Boys', 'The national leagues for boys here are MLS NEXT, ECNL and Elite Academy, all from U13.'),
  ...LEAGUES.map(
    (league): Topic => ({
      slug: league.slug,
      group: 'league',
      label: league.name.split(' and ')[0],
      title: `${league.name.split(' and ')[0]} tryouts in Southern California`,
      description: `Southern California clubs holding tryouts for ${league.name} teams. ${league.who}, ${league.ages}, with dates, fields and links to each club.`,
      intro: league.about,
      filters: { level: league.level, type: 'TRYOUT' },
      facts: [
        { label: 'Who plays', value: league.who },
        { label: 'Ages', value: league.ages },
      ],
      source: league.source,
    })
  ),
];

export const topicBySlug = (slug: string) => TOPICS.find((t) => t.slug === slug);
