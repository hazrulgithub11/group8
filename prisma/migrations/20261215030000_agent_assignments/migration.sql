BEGIN;

ALTER TYPE "UserRole" ADD VALUE 'AGENT';

ALTER TABLE "Quote"
    ADD COLUMN "assignedAgentId" UUID,
    ADD COLUMN "agentAssignedAt" TIMESTAMPTZ(3),
    ADD COLUMN "agentNote" TEXT,
    ADD COLUMN "forwardedAt" TIMESTAMPTZ(3),
    ADD CONSTRAINT "Quote_assignedAgentId_fkey"
        FOREIGN KEY ("assignedAgentId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Cases already decided before introducing agents remain available to underwriters.
UPDATE "Quote" SET "forwardedAt" = "reviewedAt" WHERE "reviewedAt" IS NOT NULL;

ALTER TABLE "Quote"
    ADD CONSTRAINT "Quote_agent_assignment_details"
        CHECK (("assignedAgentId" IS NULL) = ("agentAssignedAt" IS NULL)),
    ADD CONSTRAINT "Quote_agent_forward_details"
        CHECK (
            ("forwardedAt" IS NULL AND "agentNote" IS NULL)
            OR ("forwardedAt" IS NOT NULL AND "reviewRequestedAt" IS NOT NULL AND
                (("assignedAgentId" IS NOT NULL AND "agentNote" IS NOT NULL AND length(trim("agentNote")) > 0)
                 OR ("assignedAgentId" IS NULL AND "reviewedAt" IS NOT NULL AND "agentNote" IS NULL)))
        );

CREATE INDEX "Quote_assignedAgentId_agentAssignedAt_idx" ON "Quote" ("assignedAgentId", "agentAssignedAt");
COMMIT;
