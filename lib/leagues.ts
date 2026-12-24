export type League = {
  slug: string;
  /** As stored on profiles and listings. */
  level: string;
  name: string;
  who: string;
  ages: string;
  about: string;
  source: { name: string; url: string };
};

/** Facts here come from each league's own site. Recheck them each summer. */
export const LEAGUES: League[] = [
  {
    slug: 'mls-next',
    level: 'MLS Next',
    name: 'MLS NEXT',
    who: 'Boys',
    ages: 'U13 to U19',
    about:
      'Major League Soccer’s youth league. It has two tiers, the Homegrown Division and the Academy Division. The Homegrown Division still groups players by calendar birth year. The Academy Division moved to the August 1 cutoff in 2026/27.',
    source: { name: 'MLS NEXT age group update', url: 'https://www.mlssoccer.com/mlsnext/news/mls-next-announces-age-group-update' },
  },
  {
    slug: 'ecnl',
    level: 'ECNL',
    name: 'ECNL and ECNL Regional League',
    who: 'Girls and boys',
    ages: 'U13 to U19',
    about:
      'ECNL stands for Elite Clubs National League. The ECNL Regional League, often written ECRL or ECNL RL, is the tier below it. Southern California got its own Regional League for girls in 2024 and for boys in 2025, and clubs can move up from there. Some clubs also run Pre-ECNL teams for younger players.',
    source: {
      name: 'ECNL on the Southern Cal Regional League',
      url: 'https://theecnl.com/news/2025/8/28/ecnl-regional-league-boys-ecnl-regional-league-announces-new-southwest-competition-structure-for-2025-26-season.aspx',
    },
  },
  {
    slug: 'girls-academy',
    level: 'Girls Academy',
    name: 'Girls Academy',
    who: 'Girls',
    ages: 'U13 to U19',
    about:
      'A national girls league with more than 120 clubs in 2025/26. Games start in August, and playoffs and finals are in June and July. GA ASPIRE is its second tier, for GA clubs’ second teams and for clubs trying to move up.',
    source: { name: 'About the Girls Academy', url: 'https://girlsacademyleague.com/about/' },
  },
  {
    slug: 'elite-academy',
    level: 'Elite Academy',
    name: 'Elite Academy League',
    who: 'Boys',
    ages: 'U13 to U19',
    about:
      'The league that runs Elite Academy, or EA, and also operates the Academy Division of MLS NEXT. It has regional conferences across the country, plus a championship for U11 and U12 teams.',
    source: { name: 'About the Elite Academy League', url: 'https://eliteacademyleague.com/about/' },
  },
  {
    slug: 'national-1-league',
    level: 'National 1',
    name: 'National 1 League',
    who: 'Boys and girls',
    ages: 'U13 to U19',
    about:
      'New in 2026/27. US Club Soccer’s NPL and US Youth Soccer’s National League ended and were combined into this one. Teams get in on results, so a club can have one team in it and not the others. SOCAL Soccer League is one of its operators.',
    source: { name: 'US Club Soccer on the end of the NPL', url: 'https://www.usclubsoccer.org/npl/' },
  },
  {
    slug: 'socal-soccer-league',
    level: 'SOCAL',
    name: 'SOCAL Soccer League',
    who: 'Boys and girls',
    ages: 'U7 to U19',
    about:
      'Where a large share of Southern California club teams play. The league counts more than 180 clubs and 4,600 teams. It is part of US Club Soccer, has fall and spring seasons and a State Cup, and sets the first day its clubs can hold tryouts.',
    source: { name: 'About SOCAL Soccer League', url: 'https://socalsoccerleague.org/about/' },
  },
  {
    slug: 'coast-soccer-league',
    level: 'Coast Soccer',
    name: 'Coast Soccer League',
    who: 'Boys and girls',
    ages: 'U7 to U19',
    about:
      'A Southern California league, also called CSL, with its office in Orange. Each team moves up or down on its own results, whatever club it belongs to. CSL Premier is its top tier.',
    source: { name: 'Coast Soccer League', url: 'https://www.coastsoccer.com/' },
  },
];
