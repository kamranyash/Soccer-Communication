-- Tables for pickup games and scrimmages. Runs before every build (see package.json),
-- so every statement only adds what is missing and never changes or removes anything.
-- Keep it matched to schema.prisma.

CREATE TABLE IF NOT EXISTS "PickupGame" (
    "id" TEXT NOT NULL,
    "hostId" TEXT NOT NULL,
    "place" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "ages" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "needed" INTEGER,
    "note" TEXT,
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PickupGame_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PickupGame_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "PickupGame_endsAt_idx" ON "PickupGame"("endsAt");

CREATE TABLE IF NOT EXISTS "PickupPlayer" (
    "gameId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PickupPlayer_pkey" PRIMARY KEY ("gameId","userId"),
    CONSTRAINT "PickupPlayer_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "PickupGame"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PickupPlayer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "Scrimmage" (
    "id" TEXT NOT NULL,
    "coachId" TEXT NOT NULL,
    "ageGroup" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "hasField" BOOLEAN NOT NULL,
    "place" TEXT,
    "region" TEXT NOT NULL,
    "date" TIMESTAMP(3),
    "note" TEXT,
    "opponentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Scrimmage_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Scrimmage_coachId_fkey" FOREIGN KEY ("coachId") REFERENCES "CoachProfile"("userId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Scrimmage_opponentId_fkey" FOREIGN KEY ("opponentId") REFERENCES "CoachProfile"("userId") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Scrimmage_date_idx" ON "Scrimmage"("date");

CREATE TABLE IF NOT EXISTS "ScrimmageAsk" (
    "scrimmageId" TEXT NOT NULL,
    "coachId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ScrimmageAsk_pkey" PRIMARY KEY ("scrimmageId","coachId"),
    CONSTRAINT "ScrimmageAsk_scrimmageId_fkey" FOREIGN KEY ("scrimmageId") REFERENCES "Scrimmage"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ScrimmageAsk_coachId_fkey" FOREIGN KEY ("coachId") REFERENCES "CoachProfile"("userId") ON DELETE CASCADE ON UPDATE CASCADE
);
