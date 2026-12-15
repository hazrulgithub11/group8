-- Chat between the assigned agent and the underwriter, one conversation per case.
CREATE TABLE "CaseMessage" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "quoteId" UUID NOT NULL,
    "senderId" UUID NOT NULL,
    "text" TEXT NOT NULL CHECK (length(trim("text")) > 0),
    "sentAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CaseMessage_quoteId_fkey"
        FOREIGN KEY ("quoteId") REFERENCES "Quote" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CaseMessage_senderId_fkey"
        FOREIGN KEY ("senderId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "CaseMessage_quoteId_sentAt_idx" ON "CaseMessage" ("quoteId", "sentAt");
