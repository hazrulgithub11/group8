# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- Merging customer screens (Member 3) onto main with the pricing engine (Member 1).

## Current Goal

- Wire real API into `services/quoteService.ts` when Member 2 is ready; then underwriter screens (Member 4).

## Completed

- **Member 1 — Questionnaire backend (PostgreSQL)**
  - Migration `20261215040000_quote_reference_and_cafe_name` — adds `referenceNumber` (customer reference Q-1100 and up) and `cafeName` to `Quote`.
  - `repositories/quote.repository.ts` — Prisma access for quotes, customer lookup and purchases (purchase + BOUGHT in one transaction).
  - `services/quote.server.ts` — create (prices with the pricing engine, saves QUOTED or REFERRED), list, get by reference, buy (QUOTED, APPROVED or COUNTER_OFFERED, at the counter-offer price if any). No sign-in yet: acts as the demo customer `mia@example.test`.
  - API: `GET/POST /api/quotes`, `GET /api/quotes/[id]`, `POST /api/quotes/[id]/buy`.
  - `services/quoteService.ts` now calls the API, so the customer screens read and write PostgreSQL with no screen changes.
- **Member 1 — Underwriter summary agent (Claude Haiku 5.5)**
  - `services/underwriter-summary.service.ts` — `summarizeForUnderwriter` sends the answers, the pricing result and the customer chat to `claude-haiku-5-5` (structured output, low effort) and returns an `UnderwriterBrief`.
  - `schemas/underwriter-summary.schema.ts` — request schema (answers + chat) and the brief schema (headline, risk flags, mitigations, open questions, suggested action).
  - `app/api/underwriter-summary/route.ts` — `POST /api/underwriter-summary`; 400 on bad input, 409 for auto-quoted cases, 502/503 when Claude is unavailable.
  - Needs `ANTHROPIC_API_KEY` in `.env`. Tests mock the Claude client.
- **Member 1 — Pricing engine (P1, P2, P3, B2)**
  - `types/quote.ts` — shared `QuoteInput`, `PriceResult`, `QuoteStatus` types from the requirements doc.
  - `config/pricing.ts` — starter pricing numbers (base RM 1,000, loadings, staff and revenue limits) in one place.
  - `schemas/quote.schema.ts` — Zod input checks (`quoteInputSchema`, `parseQuoteInput`).
  - `services/pricing.service.ts` — `priceQuote`, `calculateFactors`, `getReferReasons`, `shouldRefer`, and `getPriceBreakdown` for the B2 "Why this price?" view.
  - `tests/unit/` — Vitest tests for every factor, limit, refer rule, and input check (`npm test`).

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
