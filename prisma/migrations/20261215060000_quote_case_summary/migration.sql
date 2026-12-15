-- Rule-based brief for the underwriter, built on demand for a forwarded case.
ALTER TABLE "Quote" ADD COLUMN "caseSummary" JSONB
    CHECK ("caseSummary" IS NULL OR jsonb_typeof("caseSummary") = 'object');
ALTER TABLE "Quote" ADD COLUMN "caseSummaryAt" TIMESTAMPTZ(3);
