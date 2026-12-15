# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- Merging customer screens (Member 3) onto main with the pricing engine (Member 1).

## Current Goal

- Wire real API into `services/quoteService.ts` when Member 2 is ready; then underwriter screens (Member 4).

## Completed

- **Member 1 — Pricing engine (P1, P2, P3, B2)**
  - `types/quote.ts` — shared `QuoteInput`, `PriceResult`, `QuoteStatus` types from the requirements doc.
  - `config/pricing.ts` — starter pricing numbers (base RM 1,000, loadings, staff and revenue limits) in one place.
  - `schemas/quote.schema.ts` — Zod input checks (`quoteInputSchema`, `parseQuoteInput`).
  - `services/pricing.service.ts` — `priceQuote`, `calculateFactors`, `getReferReasons`, `shouldRefer`, and `getPriceBreakdown` for the B2 "Why this price?" view.
  - `tests/unit/` — Vitest tests for every factor, limit, refer rule, and input check (`npm test`).

- **Member 3 — Customer screens (C1, C2, A2, A4)**
  - Theme tokens and Figtree; Home hub with Start questionnaire + Your quotes list.
  - `services/quoteService.ts` — in-memory create/get/list/buy, one seed per status (screens call only this file).
  - `/quote/new` — multi-step café questionnaire (A–E) before Get quote; engine fields + declaration validated; createQuote → detail.
  - `/quote/[id]` — status branches, StatusChip, PriceCard, ConfirmSheet, factors, buy toast.
  - Vitest + Testing Library: form blocks empty submit; status actions; buy → BOUGHT.

- **Member 4 — Underwriter screens (U1, U2), on mock data**
  - `app/underwriter/` — case list and case page with answers, refer reasons, price breakdown, and decision form. Uses the shared customer theme.
  - `services/decision.service.ts`, `schemas/decision.schema.ts` — decision rules and risk level, tested in `tests/unit/decision.service.test.ts`.
  - `features/underwriter/data.ts` — the only data access for these screens; in-memory until the quote repository is ready.

## In Progress

- Member 2: Prisma quote table, repository, API routes (A1, A3, A4).
- Member 3: customer screens (C1, C2, A2).
- Member 4: underwriter screens, context files, README (U1, U2).

## Next Up

- Merge remaining branches, then run Mia's simple case and a wooden-building fryer case end to end.

## Open Questions

- Pricing numbers are team placeholders; confirm them and record them in `context/project-overview.md` (Member 4).
- Premium cover (B3) is 1.5 times Basic; decide whether that multiplier lives in `config/pricing.ts` when B3 is built.
- Branding: "Café Cover" / "G8" monogram — confirm the final name.
- Which proposed questionnaire fields (beyond the 4 IN ENGINE + declaration) should persist and get pricing rules?

## Architecture Decisions

- Pricing is pure functions with no I/O, so the API layer and the screens can call it directly and tests need no mocks.
- All pricing numbers live in `config/pricing.ts`, and every function takes an optional config, because the numbers are placeholders.
- Percentages apply to the base price (not compounded), per the requirements doc.
- A referred case still gets an indicative price and all its factors, so the underwriter sees the full picture.
- API routes must validate input with `parseQuoteInput` before calling `priceQuote`.
- Customer screens call only `quoteService` (async). Real API replaces that one file later; pricing comes from `pricing.service`.

## Session Notes

- Boundaries used: revenue loading starts above RM 250,000; referral above RM 1,000,000; staff loading from 6; referral above 15.
- Home is a hub (not the full form). Form is `/quote/new`; result is `/quote/[id]`.
- `/quote/new` is a multi-step questionnaire (sections A–E from `cafe-insurance-questionnaire.md`) before Get quote. Only IN ENGINE fields (staff, revenue, construction, fryer) plus the E7 declaration are required for submit; other answers are UI-only until pricing rules and DB columns exist. Mixed construction maps to WOOD for the current engine.
