-- Claude Haiku brief for the underwriter, generated on demand from a referred case.
ALTER TABLE "Quote" ADD COLUMN "aiSummary" JSONB
    CHECK ("aiSummary" IS NULL OR jsonb_typeof("aiSummary") = 'object');
ALTER TABLE "Quote" ADD COLUMN "aiSummaryAt" TIMESTAMPTZ(3);
