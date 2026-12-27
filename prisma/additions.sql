-- Tables for pickup games, scrimmages, tournaments, profile photos, the visitor counter and tryout alerts, and what parents' accounts need.
-- Runs before every build (see package.json), so every statement only adds or allows what is missing and never touches what is saved.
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

CREATE TABLE IF NOT EXISTS "ProfilePhoto" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProfilePhoto_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProfilePhoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "ProfilePhoto_userId_key" ON "ProfilePhoto"("userId");

CREATE TABLE IF NOT EXISTS "Tournament" (
    "id" TEXT NOT NULL,
    "coachId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "starts" TEXT NOT NULL,
    "ends" TEXT NOT NULL,
    "youngest" TEXT NOT NULL,
    "oldest" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "place" TEXT NOT NULL,
    "fee" TEXT,
    "deadline" TEXT,
    "url" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Tournament_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Tournament_coachId_fkey" FOREIGN KEY ("coachId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Tournament_ends_idx" ON "Tournament"("ends");

CREATE TABLE IF NOT EXISTS "TournamentEntry" (
    "tournamentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TournamentEntry_pkey" PRIMARY KEY ("tournamentId","userId"),
    CONSTRAINT "TournamentEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "Tally" (
    "day" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "Tally_pkey" PRIMARY KEY ("day","kind","name")
);

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "lastSeenAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "Admin" (
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Admin_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "Admin_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Parents, and the children whose profiles they run. A child has no email address, because only the parent signs in.
-- Nothing in this file may use 'PARENT': Postgres can't add a value and use it in one go.
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'PARENT';
ALTER TABLE "User" ALTER COLUMN "email" DROP NOT NULL;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "parentId" TEXT
    CONSTRAINT "User_parentId_fkey" REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS "User_parentId_idx" ON "User"("parentId");

-- Emails about new tryouts.
ALTER TABLE "PlayerProfile" ADD COLUMN IF NOT EXISTS "gender" TEXT;
CREATE TABLE IF NOT EXISTS "TryoutAlert" (
    "userId" TEXT NOT NULL,
    "ageGroup" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "since" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TryoutAlert_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "TryoutAlert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE IF NOT EXISTS "FoundListing" (
    "id" TEXT NOT NULL,
    "foundAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FoundListing_pkey" PRIMARY KEY ("id")
);

-- Coaches the owner has approved. The first time this runs, every coach already here gets this date, from
-- before tryout emails began, so none of their old posts look new. With no default after that, new coaches
-- start out empty and wait.
ALTER TABLE "CoachProfile" ADD COLUMN IF NOT EXISTS "approvedAt" TIMESTAMP(3) DEFAULT '2026-12-25 12:00:00';
ALTER TABLE "CoachProfile" ALTER COLUMN "approvedAt" DROP DEFAULT;

-- Blocking and reporting. The Report table may already be there, from before anything used it.
CREATE TABLE IF NOT EXISTS "Block" (
    "blockerId" TEXT NOT NULL,
    "blockedId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Block_pkey" PRIMARY KEY ("blockerId", "blockedId"),
    CONSTRAINT "Block_blockerId_fkey" FOREIGN KEY ("blockerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Block_blockedId_fkey" FOREIGN KEY ("blockedId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Block_blockedId_idx" ON "Block"("blockedId");
CREATE TABLE IF NOT EXISTS "Report" (
    "id" TEXT NOT NULL,
    "reporterUserId" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Report_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Report_reporterUserId_fkey" FOREIGN KEY ("reporterUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
ALTER TABLE "Report" ADD COLUMN IF NOT EXISTS "conversationId" TEXT;

-- Counts for slowing down password guessing and spam.
CREATE TABLE IF NOT EXISTS "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "resetsAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);
CREATE INDEX IF NOT EXISTS "RateLimit_resetsAt_idx" ON "RateLimit"("resetsAt");

-- The game on the home page: how each day went.
CREATE TABLE IF NOT EXISTS "PlayDay" (
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "goals" INTEGER NOT NULL DEFAULT 0,
    "saves" INTEGER NOT NULL DEFAULT 0,
    "best" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "PlayDay_pkey" PRIMARY KEY ("userId","day"),
    CONSTRAINT "PlayDay_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
