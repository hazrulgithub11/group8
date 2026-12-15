-- Customer-facing reference (Q-1100, Q-1101, ...) and the café's name on each quote.
ALTER TABLE "Quote" ADD COLUMN "referenceNumber" SERIAL NOT NULL;
ALTER SEQUENCE "Quote_referenceNumber_seq" RESTART WITH 1100;
CREATE UNIQUE INDEX "Quote_referenceNumber_key" ON "Quote" ("referenceNumber");

ALTER TABLE "Quote" ADD COLUMN "cafeName" TEXT NOT NULL DEFAULT 'Neighbourhood Café'
    CHECK (length(trim("cafeName")) > 0);
