BEGIN;

ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT;

CREATE TABLE "CustomerSession" (
    "tokenHash" TEXT NOT NULL PRIMARY KEY,
    "userId" UUID NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "CustomerSession_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "CustomerSession_expiresAt_idx" ON "CustomerSession" ("expiresAt");
COMMIT;
