import type { Metadata } from 'next';
import { openGraph, pageTitle } from './metadata';
import type { PhotoId } from './photos';

export type Guide = {
  slug: string;
  title: string;
  /** For links and cards. */
  short: string;
  description: string;
  photo: PhotoId;
  /** The day the facts were last checked, YYYY-MM-DD. */
  checked: string;
};

export const GUIDES = [
  {
    slug: 'club-soccer-tryout-dates',
    title: 'When are club soccer tryouts in Southern California?',
    short: 'Tryout dates by age',
    description:
      'The first tryout dates for the 2027/28 club soccer season in Southern California, U6 to U19, with birth dates for each age group and tryouts coming up.',
    photo: 'field',
    checked: '2026-12-24',
  },
  {
    slug: 'youth-soccer-age-groups',
    title: 'Youth soccer age groups by birth date',
    short: 'Age group chart',
    description:
      'Find your U6 to U19 soccer age group for 2026/27 and 2027/28. Birth date chart for the new August 1 cutoff, plus field, ball and game sizes for each age.',
    photo: 'corner',
    checked: '2026-12-24',
  },
  {
    slug: 'southern-california-soccer-leagues',
    title: 'Southern California club soccer leagues explained',
    short: 'Leagues explained',
    description:
      'MLS NEXT, ECNL, Girls Academy, Elite Academy, National 1 League, SOCAL and Coast Soccer League: who plays in each one, and how they fit together.',
    photo: 'lineup',
    checked: '2026-12-24',
  },
  {
    slug: 'guest-player',
    title: 'How to be a guest player in club soccer',
    short: 'Being a guest player',
    description:
      'What a soccer guest player is, the player card and loan form you may need in Southern California, and what to ask the coach before a tournament.',
    photo: 'net',
    checked: '2026-12-24',
  },
  {
    slug: 'soccer-tryout-checklist',
    title: 'Club soccer tryout checklist',
    short: 'Tryout checklist',
    description:
      'What to do before, during and after a club soccer tryout: what to bring, how to sign up, and the questions about cost, travel and playing time to ask a club.',
    photo: 'sit',
    checked: '2026-12-24',
  },
] as const satisfies readonly Guide[];

export type GuideSlug = (typeof GUIDES)[number]['slug'];
export const getGuide = (slug: GuideSlug): Guide => GUIDES.find((g) => g.slug === slug)!;

export function guideMetadata(slug: GuideSlug): Metadata {
  const { title, description } = getGuide(slug);
  const url = `/guides/${slug}`;
  return { title: pageTitle(title), description, alternates: { canonical: url }, openGraph: openGraph({ title, description, url }) };
}
