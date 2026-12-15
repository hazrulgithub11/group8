# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- In progress — each member building their layer on their own branch.

## Current Goal

- Quote and Buy: instant café insurance quotes, with risky cases referred to an underwriter.

## Completed

- **Member 1 — Pricing engine (P1, P2, P3, B2)**
  - `types/quote.ts` — shared `QuoteInput`, `PriceResult`, `QuoteStatus` types from the requirements doc.
  - `config/pricing.ts` — starter pricing numbers (base RM 1,000, loadings, staff and revenue limits) in one place.
  - `schemas/quote.schema.ts` — Zod input checks (`quoteInputSchema`, `parseQuoteInput`).
  - `services/pricing.service.ts` — `priceQuote`, `calculateFactors`, `getReferReasons`, `shouldRefer`, and `getPriceBreakdown` for the B2 "Why this price?" view.
  - `tests/unit/` — Vitest tests for every factor, limit, refer rule, and input check (`npm test`).

- **Member 4 — Underwriter screens (U1, U2), on mock data**
  - `app/underwriter/` — case list (waiting and decided) and case page with answers, refer reasons, price breakdown, and decision form.
  - `services/decision.service.ts`, `schemas/decision.schema.ts` — decision rules (only `REFERRED` cases; decline needs a reason; counter-offer needs a note and a different price) and risk level.
  - `features/underwriter/data.ts` — the only data access for these screens; in-memory until the quote repository is ready.
  - `tests/unit/decision.service.test.ts` — tests for the rules, input checks, and risk level.

## In Progress

- Member 2: Prisma quote table, repository, API routes (A1, A3, A4).
- Member 3: customer screens (C1, C2, A2).
- Member 4: connect underwriter screens to the quote repository; context files, README.

## Next Up

- Merge all branches, then run Mia's simple case and a wooden-building fryer case end to end.

## Open Questions

- Pricing numbers are team placeholders; confirm them and record them in `context/project-overview.md` (Member 4).
- Premium cover (B3) is 1.5 times Basic; decide whether that multiplier lives in `config/pricing.ts` when B3 is built.
- Confirm the saved quote shape (`QuoteCase` in `features/underwriter/types.ts`), including `businessName`, which is not in `QuoteInput`.
- Confirm the risk level rule: one refer reason is Medium, two or more is High.

## Architecture Decisions

- Pricing is pure functions with no I/O, so the API layer and the screens can call it directly and tests need no mocks.
- All pricing numbers live in `config/pricing.ts`, and every function takes an optional config, because the numbers are placeholders.
- Percentages apply to the base price (not compounded), per the requirements doc.
- A referred case still gets an indicative price and all its factors, so the underwriter sees the full picture.
- API routes must validate input with `parseQuoteInput` before calling `priceQuote`.

## Session Notes

- Boundaries used: revenue loading starts above RM 250,000; referral above RM 1,000,000; staff loading from 6; referral above 15.
