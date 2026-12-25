export type Region = {
  slug: string;
  /** Stored in the database. Do not change without migrating existing rows. */
  name: string;
  /** Reads naturally after "in". */
  inName: string;
  /** The shorter name people type into a search box. */
  searchName: string;
  freeways: string[];
  cities: string[];
  intro: string;
  /** Shirt colors for players from here. */
  kit: { body: string; sleeve: string; number: string };
};

export const REGIONS: Region[] = [
  {
    slug: 'los-angeles',
    kit: { body: '#FFC53D', sleeve: '#0B1636', number: '#0B1636' },
    name: 'Los Angeles Area',
    inName: 'the Los Angeles area',
    searchName: 'Los Angeles',
    freeways: ['the 405', 'the 10', 'the 101'],
    cities: ['West LA', 'South Bay', 'San Fernando Valley', 'Pasadena', 'Glendale', 'Palos Verdes'],
    intro:
      'A club across town can be an hour away at 5pm. Check the field location before you commit: a South Bay team and a Valley team are both "LA", but they are different weeknights.',
  },
  {
    slug: 'orange-county',
    kit: { body: '#FF7A3D', sleeve: '#FFFFFF', number: '#0B1636' },
    name: 'Orange County',
    inName: 'Orange County',
    searchName: 'Orange County',
    freeways: ['the 5', 'the 405', 'the 55'],
    cities: ['Irvine', 'Anaheim', 'Huntington Beach', 'Newport Beach', 'Mission Viejo', 'Laguna Niguel'],
    intro:
      'North and south county are close enough that many families can look at clubs in both. Players near the county line should check the Los Angeles and Inland Empire listings too.',
  },
  {
    slug: 'inland-empire',
    kit: { body: '#6D4BC3', sleeve: '#FFC53D', number: '#FFFFFF' },
    name: 'Inland Empire',
    inName: 'the Inland Empire',
    searchName: 'the Inland Empire',
    freeways: ['the 15', 'the 91', 'the 215'],
    cities: ['Riverside', 'San Bernardino', 'Corona', 'Temecula', 'Murrieta', 'Redlands'],
    intro:
      'The region runs from Redlands to Temecula, so look at the city on each post first. Corona players are also within reach of Orange County, and Temecula and Murrieta players of north San Diego County.',
  },
  {
    slug: 'san-diego',
    kit: { body: '#38B0E8', sleeve: '#FFFFFF', number: '#0B1636' },
    name: 'San Diego County',
    inName: 'San Diego County',
    searchName: 'San Diego',
    freeways: ['the 5', 'the 805', 'the 78'],
    cities: ['Carlsbad', 'Encinitas', 'La Jolla', 'Chula Vista', 'Escondido'],
    intro:
      'North County and South Bay are at opposite ends of the 5, so filter by the city on each post. Escondido players can also look at Temecula and Murrieta teams in the Inland Empire listings.',
  },
  {
    slug: 'ventura-central-coast',
    kit: { body: '#0B8F7A', sleeve: '#FFFFFF', number: '#FFFFFF' },
    name: 'Central Coast / Ventura',
    inName: 'Ventura and the Central Coast',
    searchName: 'Ventura and Santa Barbara',
    freeways: ['the 101', 'the 126', 'the 23'],
    cities: ['Santa Barbara', 'Oxnard', 'Ventura', 'Thousand Oaks', 'Simi Valley'],
    intro:
      'Teams here are more spread out than in LA or Orange County. Thousand Oaks and Simi Valley players should check the Los Angeles listings as well, since the San Fernando Valley is next door.',
  },
];

export const REGION_NAMES = REGIONS.map((r) => r.name);
export const regionBySlug = (slug: string) => REGIONS.find((r) => r.slug === slug);
export const regionByName = (name?: string | null) => REGIONS.find((r) => r.name === name);

export const LEVELS = [
  'ECNL',
  'ECRL',
  'MLS Next',
  'Girls Academy',
  'Elite Academy',
  'E64',
  'National 1',
  // Ended in 2026. Still on some profiles.
  'NPL',
  'SOCAL',
  'SCDSL',
  'Coast Soccer',
  'USYS',
  'AYSO',
];

export const AGE_GROUPS = ['U8', 'U9', 'U10', 'U11', 'U12', 'U13', 'U14', 'U15', 'U16', 'U17', 'U18', 'U19'];

/** Tryouts start younger than player profiles do. */
export const TRYOUT_AGES = ['U6', 'U7', ...AGE_GROUPS];

export type Position = {
  id: string;
  name: string;
  short: string;
  number: number;
  /** Spot on the pitch, in percent across and percent down toward our goal. */
  x: number;
  y: number;
};

/** A 4-3-3, with the traditional shirt number for each spot. */
export const POSITIONS: Position[] = [
  { id: 'lw', name: 'Left wing', short: 'LW', number: 11, x: 14, y: 27 },
  { id: 'st', name: 'Striker', short: 'ST', number: 9, x: 50, y: 17 },
  { id: 'rw', name: 'Right wing', short: 'RW', number: 7, x: 86, y: 27 },
  { id: 'cm', name: 'Center mid', short: 'CM', number: 8, x: 32, y: 47 },
  { id: 'am', name: 'Attacking mid', short: 'AM', number: 10, x: 68, y: 47 },
  { id: 'dm', name: 'Defensive mid', short: 'DM', number: 6, x: 50, y: 62 },
  { id: 'lb', name: 'Left back', short: 'LB', number: 3, x: 13, y: 71 },
  { id: 'cb', name: 'Center back', short: 'CB', number: 4, x: 36, y: 78 },
  { id: 'cb2', name: 'Center back', short: 'CB', number: 5, x: 64, y: 78 },
  { id: 'rb', name: 'Right back', short: 'RB', number: 2, x: 87, y: 71 },
  { id: 'gk', name: 'Goalkeeper', short: 'GK', number: 1, x: 50, y: 95 },
];

export const POSITION_NAMES = [
  'Goalkeeper',
  'Right back',
  'Left back',
  'Center back',
  'Defensive mid',
  'Center mid',
  'Attacking mid',
  'Right wing',
  'Left wing',
  'Striker',
];

/**
 * Position is free text on older profiles, so a filter has to match the ways
 * people actually write it.
 */
export const POSITION_ALIASES: Record<string, string[]> = {
  Goalkeeper: ['goalkeeper', 'goalie', 'keeper', 'gk'],
  'Right back': ['right back', 'rightback', 'fullback', 'outside back', 'rb'],
  'Left back': ['left back', 'leftback', 'fullback', 'outside back', 'lb'],
  'Center back': ['center back', 'centerback', 'central defender', 'cb'],
  'Defensive mid': ['defensive mid', 'holding mid', 'cdm'],
  'Center mid': ['center mid', 'central mid', 'midfielder', 'cm'],
  'Attacking mid': ['attacking mid', 'cam'],
  'Right wing': ['right wing', 'winger', 'rw'],
  'Left wing': ['left wing', 'winger', 'lw'],
  Striker: ['striker', 'forward', 'center forward', 'st', 'cf'],
};

/** The shirt number that goes with a position, however it was written. */
export function positionNumber(position?: string | null): number | null {
  // The first one is their main position.
  const text = position?.split(',')[0].trim().toLowerCase();
  if (!text) return null;
  const name = POSITION_NAMES.find((n) => POSITION_ALIASES[n].some((alias) => (alias.length <= 3 ? text === alias : text.includes(alias))));
  return POSITIONS.find((p) => p.name === name)?.number ?? null;
}

export const MAX_POSITIONS = 3;

/** "cm" from an older profile reads "Center mid". */
export const positionText = (position?: string | null) => readPositions(position).join(', ') || position;

/** The positions on a profile, main one first, or none if any part of it isn't a name we use. */
export function readPositions(position?: string | null): string[] {
  const parts = position?.split(',').map((part) => part.trim()).filter(Boolean) ?? [];
  const names = parts.map((part) => {
    const text = part.toLowerCase();
    return POSITION_NAMES.find((n) => n.toLowerCase() === text || POSITION_ALIASES[n].some((a) => a.length <= 3 && a === text));
  });
  return names.every(Boolean) ? [...new Set(names as string[])].slice(0, MAX_POSITIONS) : [];
}

export const PICKUP_AGES = ['All ages', 'U10 and under', 'U11 to U13', 'U14 to U16', 'U17 to U19', 'Adults'];
export const PICKUP_LEVELS = ['All levels', 'Just for fun', 'Club level', 'Competitive'];
export const PICKUP_LENGTHS = [
  { value: '60', label: '1 hour' },
  { value: '90', label: '1 and a half hours' },
  { value: '120', label: '2 hours' },
  { value: '180', label: '3 hours' },
];

export const TEAM_GENDERS = ['Boys', 'Girls', 'Coed'];
/** The teams a player looks for. */
export const SIDES = ['Boys', 'Girls'] as const;
export type Side = (typeof SIDES)[number];
/** What someone can say is wrong when they report a member. */
export const REPORT_REASONS = [
  'Asked for something private or inappropriate',
  'Threats or bullying',
  'Pretending to be someone else',
  'Spam or a scam',
  'Something else',
];

export const SIDE_CHOICES = SIDES.map((side) => ({ value: side, label: `${side} teams` }));
export const TOURNAMENT_GENDERS = ['Boys and girls', 'Boys', 'Girls'];
export const FIELD_CHOICES = [
  { value: 'yes', label: 'We have a field' },
  { value: 'no', label: 'We need a field' },
] as const;

export const POST_TYPES = [
  { value: 'TRYOUT', label: 'Tryout' },
  { value: 'GUEST_PLAYER', label: 'Guest player needed' },
] as const;

export const postTypeLabel = (type: string) =>
  POST_TYPES.find((t) => t.value === type)?.label ?? 'Post';

export const aOrAn = (word: string) => (/^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`);
