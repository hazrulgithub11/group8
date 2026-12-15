-- Local demo identities and quotes. The identities have no login credentials.
BEGIN;

INSERT INTO "User" ("email", "role") VALUES
    ('mia@example.test', 'CUSTOMER'),
    ('underwriter@example.test', 'ADMIN'),
    ('agent@example.test', 'AGENT')
ON CONFLICT ("email") DO NOTHING;

INSERT INTO "Quote" (
    "id", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "reviewRequestedAt"
)
SELECT '10000000-0000-4000-8000-000000000001', "id", 'CONCRETE', 3, TRUE, 200000,
    'AUTO_QUOTE', 1200, '[{"label":"Kitchen with a fryer","amount":200}]',
    ARRAY[]::TEXT[], 'QUOTED', NULL
FROM "User" WHERE "email" = 'mia@example.test'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Quote" (
    "id", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "reviewRequestedAt"
)
SELECT '10000000-0000-4000-8000-000000000002', "id", 'WOOD', 3, TRUE, 200000,
    'REFER', 1450,
    '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200}]',
    ARRAY['Kitchen with a fryer in a wooden building'], 'REFERRED', CURRENT_TIMESTAMP
FROM "User" WHERE "email" = 'mia@example.test'
ON CONFLICT ("id") DO NOTHING;

COMMIT;
