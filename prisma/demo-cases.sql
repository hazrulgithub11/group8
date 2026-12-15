-- Sample cafés for the demo. Run it with: npm run db:demo
-- Safe to run again: it resets only these sample cases and leaves every other quote alone.
-- Prices, factors and referral reasons match services/pricing.service.ts.
BEGIN;

DELETE FROM "Purchase" WHERE "quoteId"::TEXT LIKE '20000000-0000-4000-8000-%';
DELETE FROM "Quote" WHERE "id"::TEXT LIKE '20000000-0000-4000-8000-%';

INSERT INTO "User" ("email", "role") VALUES
    ('underwriter@example.test', 'ADMIN'),
    ('agent@example.test', 'AGENT'),
    ('kopi-corner@cafes.example.test', 'CUSTOMER'),
    ('harbour-street-bakery@cafes.example.test', 'CUSTOMER'),
    ('bayside-beans@cafes.example.test', 'CUSTOMER'),
    ('nasi-co@cafes.example.test', 'CUSTOMER'),
    ('smokehouse-88@cafes.example.test', 'CUSTOMER'),
    ('rumah-teh@cafes.example.test', 'CUSTOMER'),
    ('old-town-toast@cafes.example.test', 'CUSTOMER'),
    ('warung-pak-din@cafes.example.test', 'CUSTOMER'),
    ('lorong-larder@cafes.example.test', 'CUSTOMER'),
    ('timber-tea@cafes.example.test', 'CUSTOMER'),
    ('the-frying-dutchman@cafes.example.test', 'CUSTOMER'),
    ('pier-9-canteen@cafes.example.test', 'CUSTOMER'),
    ('mia-s-brunch-house@cafes.example.test', 'CUSTOMER')
ON CONFLICT ("email") DO NOTHING;

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000000874', 0874, 'Kopi Corner', customer."id", 'WOOD', 3, true, 140000,
    'REFER', 1450, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200}]', ARRAY['Kitchen with a fryer in a wooden building'], 'APPROVED', NOW() - INTERVAL '527400 minutes', NOW() - INTERVAL '527400 minutes',
    agent."id", NOW() - INTERVAL '527395 minutes', NOW() - INTERVAL '527385 minutes', 'Details checked with the owner.',
    admin."id", 'APPROVED', 'Your cover is approved at the price we showed you.', NULL, NOW() - INTERVAL '525840 minutes'
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'kopi-corner@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000000902', 0902, 'Harbour Street Bakery', customer."id", 'CONCRETE', 16, false, 610000,
    'REFER', 1250, '[{"label":"Staff over 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]', ARRAY['More than 15 staff'], 'COUNTER_OFFERED', NOW() - INTERVAL '504600 minutes', NOW() - INTERVAL '504600 minutes',
    agent."id", NOW() - INTERVAL '504595 minutes', NOW() - INTERVAL '504585 minutes', 'Details checked with the owner.',
    admin."id", 'COUNTER_OFFERED', 'The price allows for the larger team you plan to hire this year.', 1350, NOW() - INTERVAL '502800 minutes'
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'harbour-street-bakery@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001031', 1031, 'Bayside Beans', customer."id", 'CONCRETE', 17, false, 540000,
    'REFER', 1250, '[{"label":"Staff over 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]', ARRAY['More than 15 staff'], 'APPROVED', NOW() - INTERVAL '5880 minutes', NOW() - INTERVAL '5880 minutes',
    agent."id", NOW() - INTERVAL '5875 minutes', NOW() - INTERVAL '5865 minutes', 'Details checked with the owner.',
    admin."id", 'APPROVED', 'Your cover is approved at the price we showed you.', NULL, NOW() - INTERVAL '4260 minutes'
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'bayside-beans@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001034', 1034, 'Nasi & Co', customer."id", 'CONCRETE', 14, true, 1100000,
    'REFER', 1450, '[{"label":"Kitchen with a fryer","amount":200},{"label":"Staff 6 to 15","amount":100},{"label":"Revenue over RM 1,000,000","amount":150}]', ARRAY['Yearly revenue over RM 1,000,000'], 'BOUGHT', NOW() - INTERVAL '5400 minutes', NOW() - INTERVAL '5400 minutes',
    agent."id", NOW() - INTERVAL '5395 minutes', NOW() - INTERVAL '5385 minutes', 'Details checked with the owner.',
    admin."id", 'APPROVED', 'Your cover is approved at the price we showed you.', NULL, NOW() - INTERVAL '3960 minutes'
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'nasi-co@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Purchase" ("quoteId", "price", "purchasedAt")
SELECT "id", "price", NOW() - INTERVAL '2 days' FROM "Quote" WHERE "id" = '20000000-0000-4000-8000-000000001034';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001036', 1036, 'Smokehouse 88', customer."id", 'WOOD', 34, true, 2400000,
    'REFER', 1700, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200},{"label":"Staff over 15","amount":100},{"label":"Revenue over RM 1,000,000","amount":150}]', ARRAY['Kitchen with a fryer in a wooden building', 'More than 15 staff', 'Yearly revenue over RM 1,000,000'], 'DECLINED', NOW() - INTERVAL '4980 minutes', NOW() - INTERVAL '4980 minutes',
    agent."id", NOW() - INTERVAL '4975 minutes', NOW() - INTERVAL '4965 minutes', 'Details checked with the owner.',
    admin."id", 'DECLINED', 'We can''t cover a fryer in a wooden building at this size. Moving the kitchen to a concrete unit would change that.', NULL, NOW() - INTERVAL '3000 minutes'
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'smokehouse-88@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001039', 1039, 'Rumah Teh', customer."id", 'WOOD', 7, true, 310000,
    'REFER', 1700, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200},{"label":"Staff 6 to 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]', ARRAY['Kitchen with a fryer in a wooden building'], 'COUNTER_OFFERED', NOW() - INTERVAL '4440 minutes', NOW() - INTERVAL '4440 minutes',
    agent."id", NOW() - INTERVAL '4435 minutes', NOW() - INTERVAL '4425 minutes', 'Details checked with the owner.',
    admin."id", 'COUNTER_OFFERED', 'The price is higher because the fryer sits against a timber wall and there is no fire suppression system.', 1950, NOW() - INTERVAL '2700 minutes'
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'rumah-teh@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001042', 1042, 'Kopi Corner', customer."id", 'WOOD', 4, true, 180000,
    'REFER', 1450, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200}]', ARRAY['Kitchen with a fryer in a wooden building'], 'REFERRED', NOW() - INTERVAL '3084 minutes', NOW() - INTERVAL '3084 minutes',
    agent."id", NOW() - INTERVAL '3079 minutes', NOW() - INTERVAL '3069 minutes', 'Owner says the fryer is small and used at lunch only.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'kopi-corner@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001044', 1044, 'Old Town Toast', customer."id", 'WOOD', 9, true, 420000,
    'REFER', 1700, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200},{"label":"Staff 6 to 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]', ARRAY['Kitchen with a fryer in a wooden building'], 'REFERRED', NOW() - INTERVAL '2310 minutes', NOW() - INTERVAL '2310 minutes',
    agent."id", NOW() - INTERVAL '2305 minutes', NOW() - INTERVAL '2295 minutes', 'Site photos checked. Two extinguishers, both serviced this year.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'old-town-toast@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001047', 1047, 'Warung Pak Din', customer."id", 'WOOD', 18, true, 640000,
    'REFER', 1700, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200},{"label":"Staff over 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]', ARRAY['Kitchen with a fryer in a wooden building', 'More than 15 staff'], 'REFERRED', NOW() - INTERVAL '1632 minutes', NOW() - INTERVAL '1632 minutes',
    agent."id", NOW() - INTERVAL '1627 minutes', NOW() - INTERVAL '1617 minutes', 'Owner is planning to fit a fire suppression system next quarter.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'warung-pak-din@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001051', 1051, 'Harbour Street Bakery', customer."id", 'CONCRETE', 22, false, 890000,
    'REFER', 1250, '[{"label":"Staff over 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]', ARRAY['More than 15 staff'], 'REFERRED', NOW() - INTERVAL '1188 minutes', NOW() - INTERVAL '1188 minutes',
    agent."id", NOW() - INTERVAL '1183 minutes', NOW() - INTERVAL '1173 minutes', 'Most of the 22 staff are part-time.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'harbour-street-bakery@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001053', 1053, 'Lorong Larder', customer."id", 'CONCRETE', 26, true, 1350000,
    'REFER', 1450, '[{"label":"Kitchen with a fryer","amount":200},{"label":"Staff over 15","amount":100},{"label":"Revenue over RM 1,000,000","amount":150}]', ARRAY['More than 15 staff', 'Yearly revenue over RM 1,000,000'], 'REFERRED', NOW() - INTERVAL '858 minutes', NOW() - INTERVAL '858 minutes',
    agent."id", NOW() - INTERVAL '853 minutes', NOW() - INTERVAL '843 minutes', 'Accounts checked. Revenue is in line with last year.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'lorong-larder@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001056', 1056, 'Timber & Tea', customer."id", 'WOOD', 5, true, 230000,
    'REFER', 1450, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200}]', ARRAY['Kitchen with a fryer in a wooden building'], 'REFERRED', NOW() - INTERVAL '582 minutes', NOW() - INTERVAL '582 minutes',
    agent."id", NOW() - INTERVAL '577 minutes', NOW() - INTERVAL '567 minutes', 'Landlord confirmed the wiring was replaced in 2024.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'timber-tea@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001058', 1058, 'The Frying Dutchman', customer."id", 'WOOD', 31, true, 1750000,
    'REFER', 1700, '[{"label":"Wooden building","amount":250},{"label":"Kitchen with a fryer","amount":200},{"label":"Staff over 15","amount":100},{"label":"Revenue over RM 1,000,000","amount":150}]', ARRAY['Kitchen with a fryer in a wooden building', 'More than 15 staff', 'Yearly revenue over RM 1,000,000'], 'REFERRED', NOW() - INTERVAL '366 minutes', NOW() - INTERVAL '366 minutes',
    agent."id", NOW() - INTERVAL '361 minutes', NOW() - INTERVAL '351 minutes', 'Large wooden site with a fryer. Please look at this one closely.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'the-frying-dutchman@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001059', 1059, 'Pier 9 Canteen', customer."id", 'CONCRETE', 19, true, 760000,
    'REFER', 1450, '[{"label":"Kitchen with a fryer","amount":200},{"label":"Staff over 15","amount":100},{"label":"Revenue RM 250,001 to 1,000,000","amount":150}]', ARRAY['More than 15 staff'], 'REFERRED', NOW() - INTERVAL '144 minutes', NOW() - INTERVAL '144 minutes',
    agent."id", NOW() - INTERVAL '139 minutes', NOW() - INTERVAL '129 minutes', 'Staff count includes a weekend catering team.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'pier-9-canteen@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

INSERT INTO "Quote" (
    "id", "referenceNumber", "cafeName", "customerId", "buildingType", "staffCount", "hasFryer", "annualRevenue",
    "pricingDecision", "price", "factors", "referReasons", "status", "createdAt", "reviewRequestedAt",
    "assignedAgentId", "agentAssignedAt", "forwardedAt", "agentNote",
    "reviewerId", "reviewDecision", "reviewNote", "counterOfferPrice", "reviewedAt"
) SELECT
    '20000000-0000-4000-8000-000000001060', 1060, 'Mia''s Brunch House', customer."id", 'CONCRETE', 12, true, 1200000,
    'REFER', 1450, '[{"label":"Kitchen with a fryer","amount":200},{"label":"Staff 6 to 15","amount":100},{"label":"Revenue over RM 1,000,000","amount":150}]', ARRAY['Yearly revenue over RM 1,000,000'], 'REFERRED', NOW() - INTERVAL '36 minutes', NOW() - INTERVAL '36 minutes',
    agent."id", NOW() - INTERVAL '31 minutes', NOW() - INTERVAL '21 minutes', 'Revenue rose after a second seating area opened.',
    NULL, NULL, NULL, NULL, NULL
FROM "User" customer, "User" agent, "User" admin
WHERE customer."email" = 'mia-s-brunch-house@cafes.example.test' AND agent."email" = 'agent@example.test' AND admin."email" = 'underwriter@example.test';

COMMIT;
