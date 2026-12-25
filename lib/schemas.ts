import { z } from 'zod';
import {
  AGE_GROUPS,
  LEVELS,
  PICKUP_AGES,
  PICKUP_LENGTHS,
  PICKUP_LEVELS,
  POSITION_NAMES,
  REGION_NAMES,
  REPORT_REASONS,
  SIDES,
  TEAM_GENDERS,
  TOURNAMENT_GENDERS,
  TRYOUT_AGES,
} from './options';
import { readLink } from './links';
import { formatRecord, parseRecord } from './record';

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => v || null);

const oneOf = (values: readonly string[], message: string) => z.enum(values as [string, ...string[]], { message });
const chosenLater = (values: readonly string[]) =>
  z.enum(['', ...values] as [string, ...string[]]).nullish().transform((v) => v || null);

export const postSchema = z.object({
  type: z.enum(['TRYOUT', 'GUEST_PLAYER']),
  title: z.string().trim().min(1, 'Add a title.').max(140, 'Keep the title under 140 characters.'),
  description: z.string().trim().min(1, 'Add a description.').max(5000),
  date: optionalText(40),
  location: optionalText(200),
  region: z.enum(REGION_NAMES as [string, ...string[]], { message: 'Choose a region.' }),
  needs: optionalText(2000),
  status: z.enum(['active', 'inactive']).optional(),
});

const profileFields = {
  firstName: optionalText(60),
  lastName: optionalText(60),
  level: optionalText(60),
  region: optionalText(60),
  contactEmail: optionalText(200),
  contactPhone: optionalText(40),
  bio: optionalText(3000),
  isPublic: z.boolean().optional(),
};

export const playerSchema = z.object({
  ...profileFields,
  team: optionalText(120),
  position: optionalText(60),
  ageGroup: optionalText(20),
  gender: chosenLater(SIDES),
});

export const coachSchema = z.object({
  ...profileFields,
  club: optionalText(120),
  teamName: optionalText(120),
  record: optionalText(1500).transform((v) => formatRecord(parseRecord(v)) || null),
});

/** What a parent says about a child to sign them up. The rest goes on the profile. */
export const childSchema = z.object({
  firstName: z.string({ message: 'Add your child’s first name.' }).trim().min(1, 'Add your child’s first name.').max(60, 'That name is too long.'),
  ageGroup: chosenLater(AGE_GROUPS),
  gender: chosenLater(SIDES),
  position: chosenLater(POSITION_NAMES),
  region: chosenLater(REGION_NAMES),
});

export const alertSchema = z.object({
  ageGroup: oneOf(TRYOUT_AGES, 'Choose an age group.'),
  gender: oneOf(SIDES, 'Choose boys or girls teams.'),
  region: oneOf(REGION_NAMES, 'Choose a region.'),
});

/** A parent's answers are about their child, so childSchema reads those. */
export const roleSchema = z.object({
  role: z.enum(['PLAYER', 'COACH', 'PARENT']),
  firstName: optionalText(60),
  lastName: optionalText(60),
  position: chosenLater(POSITION_NAMES),
  club: optionalText(120),
  region: chosenLater(REGION_NAMES),
});

const region = oneOf(REGION_NAMES, 'Choose a region.');

export const pickupSchema = z.object({
  when: z.enum(['now', 'later'], { message: 'Choose when it starts.' }),
  startsAt: optionalText(40),
  minutes: oneOf(PICKUP_LENGTHS.map((l) => l.value), 'Choose how long you’ll play.').transform(Number),
  place: z.string().trim().min(1, 'Add the field or park.').max(120, 'Keep the field name under 120 characters.'),
  city: z.string().trim().min(1, 'Add the city.').max(60, 'Keep the city under 60 characters.'),
  region,
  ages: oneOf(PICKUP_AGES, 'Choose an age range.'),
  level: oneOf(PICKUP_LEVELS, 'Choose a level.'),
  needed: z
    .string()
    .trim()
    .regex(/^([1-9]|[1-3]\d|40)?$/, 'Players needed has to be between 1 and 40, or empty.')
    .nullish()
    .transform((v) => (v ? Number(v) : null)),
  note: optionalText(600),
});

export const scrimmageSchema = z
  .object({
    ageGroup: oneOf(TRYOUT_AGES, 'Choose an age group.'),
    gender: oneOf(TEAM_GENDERS, 'Choose boys, girls or coed.'),
    level: oneOf(LEVELS, 'Choose a level.'),
    hasField: z.enum(['yes', 'no'], { message: 'Say if you have a field.' }).transform((v) => v === 'yes'),
    place: optionalText(160),
    region,
    date: optionalText(40),
    note: optionalText(1500),
  })
  .refine((s) => !s.hasField || s.place, { message: 'Add the field and city.' });

const day = (message: string) =>
  z
    .string({ message })
    .regex(/^20\d\d-\d\d-\d\d$/, message)
    .refine((d) => !isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), message);

export const tournamentSchema = z
  .object({
    name: z.string().trim().min(3, 'Add the tournament’s name.').max(100, 'Keep the name under 100 characters.'),
    starts: day('Choose the first day.'),
    ends: day('Choose the last day.'),
    youngest: oneOf(TRYOUT_AGES, 'Choose the youngest age group.'),
    oldest: oneOf(TRYOUT_AGES, 'Choose the oldest age group.'),
    gender: oneOf(TOURNAMENT_GENDERS, 'Choose boys, girls or both.'),
    region,
    place: z.string().trim().min(1, 'Add the fields and city.').max(160, 'Keep the place under 160 characters.'),
    fee: optionalText(80),
    deadline: z.union([z.literal(''), day('Choose the day sign-ups close.')]).nullish().transform((v) => v || null),
    url: optionalText(600).transform((v, ctx) => {
      if (!v) return null;
      const link = readLink(v, { videoOnly: false });
      if ('url' in link) return link.url;
      ctx.addIssue({ code: 'custom', message: link.error });
      return z.NEVER;
    }),
    note: optionalText(1500),
  })
  .refine((t) => t.ends >= t.starts, { message: 'The last day is before the first day.' })
  .refine((t) => Date.parse(t.ends) - Date.parse(t.starts) <= 14 * 864e5, { message: 'Keep it to two weeks. Post longer events in parts.' })
  .refine((t) => Date.parse(t.starts) < Date.now() + 550 * 864e5, { message: 'Pick a day in the next year and a half.' })
  .refine((t) => TRYOUT_AGES.indexOf(t.oldest) >= TRYOUT_AGES.indexOf(t.youngest), { message: 'The oldest age group is younger than the youngest.' })
  .refine((t) => !t.deadline || t.deadline <= t.starts, { message: 'Sign-ups have to close before it starts.' });

export const askSchema = z.object({
  message: z.string().trim().min(1, 'Write a message first.').max(2000, 'Keep the message under 2,000 characters.'),
});

export const messageSchema = z.object({
  conversationId: z.string({ message: 'Choose a conversation.' }).min(1, 'Choose a conversation.'),
  // Cut off rather than refused, like the box it's typed in.
  body: z.string({ message: 'Write a message first.' }).trim().min(1, 'Write a message first.').transform((v) => v.slice(0, 5000)),
});

export const reportSchema = z.object({
  userId: z.string({ message: 'Choose who this is about.' }).min(1, 'Choose who this is about.'),
  conversationId: optionalText(60),
  why: oneOf(REPORT_REASONS, 'Choose what’s wrong.'),
  details: optionalText(2000),
});
