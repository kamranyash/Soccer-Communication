import { PrismaClient } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const TRYOUTS = ['/', '/open/posts', '/tryouts/[region]', '/tryouts/[region]/[id]', '/guides/club-soccer-tryout-dates'];
const PEOPLE = [...TRYOUTS, '/open/players', '/open/coaches', '/open/pickup', '/open/tournaments'];

/** The pages made ahead of time that show each kind of record. */
const SHOWN_ON: Record<string, string[]> = {
  Post: TRYOUTS,
  PickupGame: ['/', '/open/pickup'],
  PickupPlayer: ['/', '/open/pickup'],
  Tournament: ['/', '/open/tournaments'],
  TournamentEntry: ['/open/tournaments'],
  PlayerProfile: ['/open/players', '/open/tournaments'],
  CoachProfile: PEOPLE,
  User: PEOPLE,
};
const CHANGES = /^(create|update|upsert|delete)/;

/** Every change goes through here, so someone who hides or deletes something never waits for it to go. */
const connect = () =>
  new PrismaClient().$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const result = await query(args);
          if (CHANGES.test(operation)) {
            // By page, not address: visitors reach /open/players as /players.
            for (const page of SHOWN_ON[model] ?? []) revalidatePath(page, 'page');
          }
          return result;
        },
      },
    },
  }) as unknown as PrismaClient;

export const prisma = globalForPrisma.prisma ?? connect();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
