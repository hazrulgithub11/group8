CREATE TABLE "AdminSession" (
    "tokenHash" TEXT NOT NULL PRIMARY KEY,
    "userId" UUID NOT NULL REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL
);

CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession" ("expiresAt");
