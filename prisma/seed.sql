-- Local demo identities and quotes. The identities have no login credentials.
BEGIN;

INSERT INTO "User" ("email", "role") VALUES
    ('mia@example.test', 'CUSTOMER'),
    ('underwriter@example.test', 'ADMIN'),
    ('cafes@example.test', 'CUSTOMER')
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

-- Other cafés' referred cases, so the underwriter list has work in it.
INSERT INTO "Quote" (
    "id", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
)
SELECT '10000000-0000-4000-8000-000000000100', 'Kopi Corner', "id", 'WOOD', 4, TRUE, 180000,
    'REFER', 1450, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200}]',
    ARRAY['Kitchen with a fryer in a wooden building'], 'REFERRED', CURRENT_TIMESTAMP - INTERVAL '51.4 hours', CURRENT_TIMESTAMP - INTERVAL '51.4 hours',
    NULL, NULL, NULL, NULL, NULL
FROM "User" WHERE "email" = 'cafes@example.test'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Quote" (
    "id", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
)
SELECT '10000000-0000-4000-8000-000000000101', 'Warung Pak Din', "id", 'WOOD', 18, TRUE, 640000,
    'REFER', 1700, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200},{"label":"Staff over 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]',
    ARRAY['Kitchen with a fryer in a wooden building', 'More than 15 staff'], 'REFERRED', CURRENT_TIMESTAMP - INTERVAL '27.2 hours', CURRENT_TIMESTAMP - INTERVAL '27.2 hours',
    NULL, NULL, NULL, NULL, NULL
FROM "User" WHERE "email" = 'cafes@example.test'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Quote" (
    "id", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
)
SELECT '10000000-0000-4000-8000-000000000102', 'Harbour Street Bakery', "id", 'CONCRETE', 22, FALSE, 890000,
    'REFER', 1250, '[{"label":"Staff over 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]',
    ARRAY['More than 15 staff'], 'REFERRED', CURRENT_TIMESTAMP - INTERVAL '19.8 hours', CURRENT_TIMESTAMP - INTERVAL '19.8 hours',
    NULL, NULL, NULL, NULL, NULL
FROM "User" WHERE "email" = 'cafes@example.test'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Quote" (
    "id", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
)
SELECT '10000000-0000-4000-8000-000000000103', 'The Frying Dutchman', "id", 'WOOD', 31, TRUE, 1750000,
    'REFER', 1700, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200},{"label":"Staff over 15","amount":100},{"label":"Revenue over RM 1,000,000","amount":150}]',
    ARRAY['Kitchen with a fryer in a wooden building', 'More than 15 staff', 'Yearly revenue over RM 1,000,000'], 'REFERRED', CURRENT_TIMESTAMP - INTERVAL '6.1 hours', CURRENT_TIMESTAMP - INTERVAL '6.1 hours',
    NULL, NULL, NULL, NULL, NULL
FROM "User" WHERE "email" = 'cafes@example.test'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Quote" (
    "id", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
)
SELECT '10000000-0000-4000-8000-000000000104', 'Mia''s Brunch House', "id", 'CONCRETE', 12, TRUE, 1200000,
    'REFER', 1450, '[{"label":"Kitchen with a fryer","amount":200},{"label":"Staff 6 to 15","amount":100},{"label":"Revenue over RM 1,000,000","amount":150}]',
    ARRAY['Yearly revenue over RM 1,000,000'], 'REFERRED', CURRENT_TIMESTAMP - INTERVAL '0.6 hours', CURRENT_TIMESTAMP - INTERVAL '0.6 hours',
    NULL, NULL, NULL, NULL, NULL
FROM "User" WHERE "email" = 'cafes@example.test'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Quote" (
    "id", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
)
SELECT '10000000-0000-4000-8000-000000000105', 'Rumah Teh', "id", 'WOOD', 7, TRUE, 310000,
    'REFER', 1700, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200},{"label":"Staff 6 to 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]',
    ARRAY['Kitchen with a fryer in a wooden building'], 'COUNTER_OFFERED', CURRENT_TIMESTAMP - INTERVAL '74 hours', CURRENT_TIMESTAMP - INTERVAL '74 hours',
    (SELECT "id" FROM "User" WHERE "email" = 'underwriter@example.test'), 'COUNTER_OFFERED',
    'The price is higher because the fryer sits against a timber wall and there is no fire suppression system.', 1950, CURRENT_TIMESTAMP - INTERVAL '45 hours'
FROM "User" WHERE "email" = 'cafes@example.test'
ON CONFLICT ("id") DO NOTHING;

COMMIT;
