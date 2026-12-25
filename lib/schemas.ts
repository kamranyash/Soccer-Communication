import { z } from 'zod';
import {
  LEVELS,
  PICKUP_AGES,
  PICKUP_LENGTHS,
  PICKUP_LEVELS,
  POSITION_NAMES,
  REGION_NAMES,
  TEAM_GENDERS,
  TRYOUT_AGES,
} from './options';
import { formatRecord, parseRecord } from './record';

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => v || null);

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
});

export const coachSchema = z.object({
  ...profileFields,
  club: optionalText(120),
  teamName: optionalText(120),
  record: optionalText(1500).transform((v) => formatRecord(parseRecord(v)) || null),
});

const oneOf = (values: readonly string[], message: string) => z.enum(values as [string, ...string[]], { message });
const chosenLater = (values: readonly string[]) =>
  z.enum(['', ...values] as [string, ...string[]]).nullish().transform((v) => v || null);

export const roleSchema = z.object({
  role: z.enum(['PLAYER', 'COACH']),
  firstName: optionalText(60),
  lastName: optionalText(60),
  position: chosenLater(POSITION_NAMES),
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

export const askSchema = z.object({
  message: z.string().trim().min(1, 'Write a message first.').max(2000, 'Keep the message under 2,000 characters.'),
});
