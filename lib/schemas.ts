import { z } from 'zod';
import { REGION_NAMES } from './options';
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
