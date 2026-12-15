# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- Merging customer screens (Member 3) onto main with the pricing engine (Member 1).

## Current Goal

- Wire real API into `services/quoteService.ts` when Member 2 is ready; then underwriter screens (Member 4).

## Completed

- **Member 1 — Underwriter screens on PostgreSQL**
  - `features/underwriter/data.ts` now reads referred quotes from the database and saves decisions there (mock cases removed).
  - `repositories/quote.repository.ts` — `listUnderwriterCases`, `findQuoteByReference`, `recordDecision` (updates only while REFERRED, so two underwriters can't both decide a case).
  - Decisions are recorded against the demo underwriter `underwriter@example.test` (ADMIN) until sign-in exists. Approvals store the note "Approved at the quoted price." because the database requires a review note.
  - `prisma/seed.sql` adds six other cafés' referred cases (owner `cafes@example.test`) so the underwriter list has work in it.
- **Member 1 — Questionnaire backend (PostgreSQL)**
  - Migration `20261215040000_quote_reference_and_cafe_name` — adds `referenceNumber` (customer reference Q-1100 and up) and `cafeName` to `Quote`.
  - `repositories/quote.repository.ts` — Prisma access for quotes, customer lookup and purchases (purchase + BOUGHT in one transaction).
  - `services/quote.server.ts` — create (prices with the pricing engine, saves QUOTED or REFERRED), list, get by reference, buy (QUOTED, APPROVED or COUNTER_OFFERED, at the counter-offer price if any). No sign-in yet: acts as the demo customer `mia@example.test`.
  - API: `GET/POST /api/quotes`, `GET /api/quotes/[id]`, `POST /api/quotes/[id]/buy`.
  - `services/quoteService.ts` now calls the API, so the customer screens read and write PostgreSQL with no screen changes.
- **Member 1 — Underwriter summary (rule-based, no AI)**
  - `services/underwriter-summary.service.ts` — `summarizeForUnderwriter` builds an `UnderwriterBrief` from fixed rules: risk flags from the answers (same limits as `config/pricing.ts`), open questions per risk, safety measures and requests from keywords in the customer's chat, and a suggested action. Replaced the earlier Claude Haiku version at the team's request (Haiku code is in commit e8da479).
  - `schemas/underwriter-summary.schema.ts` — request schema (answers + optional chat) and the brief schema (headline, risk flags, mitigations, open questions, suggested action).
  - `app/api/underwriter-summary/route.ts` — `POST /api/underwriter-summary`; 400 on bad input, 409 for auto-quoted cases.
  - No API key or external service needed.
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

- **Member 1 — Case summary on the underwriter case page**
  - `features/underwriter/components/case-summary-panel.tsx` — Generate / Refresh button and the rule-based brief (risk flags, safety measures, open questions, suggested action). Advice only; the underwriter still decides.
  - `features/underwriter/data.ts` `generateCaseSummary` + `actions.ts` `summarizeCase` — builds the brief from the answers and pricing result (no customer chat yet) and saves it in `Quote.aiSummary` / `aiSummaryAt` (migration `20261215050000_quote_ai_summary`).
  - Tests: `tests/unit/underwriter-data.test.ts`, `tests/unit/underwriter-actions.test.ts`.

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
