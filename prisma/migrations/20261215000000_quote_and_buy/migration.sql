BEGIN;

CREATE TYPE "UserRole" AS ENUM ('CUSTOMER', 'ADMIN');
CREATE TYPE "BuildingType" AS ENUM ('CONCRETE', 'WOOD');
CREATE TYPE "PricingDecision" AS ENUM ('AUTO_QUOTE', 'REFER');
CREATE TYPE "QuoteStatus" AS ENUM (
    'QUOTED', 'REFERRED', 'APPROVED', 'COUNTER_OFFERED', 'DECLINED', 'BOUGHT'
);
CREATE TYPE "ReviewDecision" AS ENUM ('APPROVED', 'COUNTER_OFFERED', 'DECLINED');

CREATE TABLE "User" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'CUSTOMER'
);
CREATE UNIQUE INDEX "User_email_key" ON "User" ("email");

CREATE TABLE "Quote" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "customerId" UUID NOT NULL,
    "buildingType" "BuildingType" NOT NULL,
    "staffCount" INTEGER NOT NULL CHECK ("staffCount" >= 0),
    "hasFryer" BOOLEAN NOT NULL,
    "annualRevenue" DECIMAL(14, 2) NOT NULL CHECK ("annualRevenue" >= 0),
    "pricingDecision" "PricingDecision" NOT NULL,
    "price" DECIMAL(14, 2) NOT NULL CHECK ("price" >= 0),
    "factors" JSONB NOT NULL DEFAULT '[]' CHECK (jsonb_typeof("factors") = 'array'),
    "referReasons" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "status" "QuoteStatus" NOT NULL,
    "reviewRequestedAt" TIMESTAMPTZ(3),
    "reviewerId" UUID,
    "reviewDecision" "ReviewDecision",
    "reviewNote" TEXT,
    "counterOfferPrice" DECIMAL(14, 2) CHECK ("counterOfferPrice" >= 0),
    "reviewedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Quote_customerId_fkey"
        FOREIGN KEY ("customerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Quote_reviewerId_fkey"
        FOREIGN KEY ("reviewerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Quote_review_details" CHECK (
        (
            "reviewDecision" IS NULL AND "reviewerId" IS NULL AND "reviewNote" IS NULL
            AND "reviewedAt" IS NULL AND "counterOfferPrice" IS NULL
        ) OR (
            "reviewDecision" IS NOT NULL AND "reviewerId" IS NOT NULL
            AND "reviewNote" IS NOT NULL AND length(trim("reviewNote")) > 0
            AND "reviewedAt" IS NOT NULL AND "reviewRequestedAt" IS NOT NULL
            AND (("reviewDecision" = 'COUNTER_OFFERED') = ("counterOfferPrice" IS NOT NULL))
        )
    ),
    CONSTRAINT "Quote_status_matches_decisions" CHECK (
        CASE "status"
            WHEN 'QUOTED' THEN "pricingDecision" = 'AUTO_QUOTE' AND "reviewDecision" IS NULL
            WHEN 'REFERRED' THEN "pricingDecision" = 'REFER' AND "reviewDecision" IS NULL
            WHEN 'APPROVED' THEN "pricingDecision" = 'REFER' AND "reviewDecision" IS NOT DISTINCT FROM 'APPROVED'
            WHEN 'COUNTER_OFFERED' THEN "pricingDecision" = 'REFER' AND "reviewDecision" IS NOT DISTINCT FROM 'COUNTER_OFFERED'
            WHEN 'DECLINED' THEN "pricingDecision" = 'REFER' AND "reviewDecision" IS NOT DISTINCT FROM 'DECLINED'
            WHEN 'BOUGHT' THEN (
                ("pricingDecision" = 'AUTO_QUOTE' AND "reviewDecision" IS NULL)
                OR ("pricingDecision" = 'REFER' AND "reviewDecision" IS NOT NULL
                    AND "reviewDecision" IN ('APPROVED', 'COUNTER_OFFERED'))
            )
        END
    )
);
CREATE INDEX "Quote_customerId_createdAt_idx" ON "Quote" ("customerId", "createdAt");
CREATE INDEX "Quote_status_reviewRequestedAt_idx" ON "Quote" ("status", "reviewRequestedAt");

CREATE TABLE "Purchase" (
    "quoteId" UUID PRIMARY KEY,
    "price" DECIMAL(14, 2) NOT NULL CHECK ("price" >= 0),
    "purchasedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Purchase_quoteId_fkey"
        FOREIGN KEY ("quoteId") REFERENCES "Quote" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

COMMIT;
