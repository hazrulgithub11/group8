# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- Connecting the customer screens to the shared PostgreSQL quote model.

## Current Goal

- Integrate the underwriter screens with the completed admin API.

## Completed

- **Member 1 — Case summary for the underwriter (rule-based, no AI)**
  - `services/underwriter-summary.service.ts` — `summarizeForUnderwriter` builds an `UnderwriterBrief` from fixed rules: risk flags from the answers (same limits as `config/pricing.ts`), open questions per risk, safety measures and requests from keywords in the customer's words and staff notes, and a suggested action. Replaced the earlier Claude Haiku version at the team's request.
  - `schemas/underwriter-summary.schema.ts` — request schema (answers + optional chat) and the brief schema (headline, risk flags, mitigations, open questions, suggested action).
  - `app/api/underwriter-summary/route.ts` — `POST /api/underwriter-summary`; 400 on bad input, 409 for auto-quoted cases.
  - `features/underwriter/components/case-summary-panel.tsx` in the case review — Generate / Refresh builds the brief from the case, the agent's note and the agent's chat messages, and saves it in `Quote.caseSummary` / `caseSummaryAt` (migration `20261215060000_quote_case_summary`). Advice only; the underwriter still decides.
  - No API key or external service needed.
- **Member 1 — Pricing engine (P1, P2, P3, B2)**
  - `types/quote.ts` — shared `QuoteInput`, `PriceResult`, `QuoteStatus` types from the requirements doc.
  - `config/pricing.ts` — starter pricing numbers (base RM 1,000, loadings, staff and revenue limits) in one place.
  - `schemas/quote.schema.ts` — Zod input checks (`quoteInputSchema`, `parseQuoteInput`).
  - `services/pricing.service.ts` — `priceQuote`, `calculateFactors`, `getReferReasons`, `shouldRefer`, and `getPriceBreakdown` for the B2 "Why this price?" view.
  - `tests/unit/` — Vitest tests for every factor, limit, refer rule, and input check (`npm test`).

- **Member 3 — Customer screens (C1, C2, A2, A4)**
  - Theme tokens and Figtree; Home hub with Get quote + Your quotes list.
  - `services/quoteService.ts` — HTTP client for the existing customer screens.
  - `/quote/new` — validated questionnaire, Get quote → createQuote → detail.
  - Theme tokens and Figtree; Home hub with Start questionnaire + Your quotes list.
  - `/quote/new` — multi-step café questionnaire (A–E) before Get quote; engine fields + declaration validated; createQuote → detail.
  - `/quote/[id]` — status branches, StatusChip, PriceCard, ConfirmSheet, factors, buy toast.
  - Vitest + Testing Library: form blocks empty submit; status actions; buy → BOUGHT.
- **Member 4 — Underwriter screens (U1, U2), on the database**
  - `app/underwriter/` — staff dashboard with a sidebar: figures, charts that filter the case table, decided cases, clients, and a case page with the decision form. Follows the agent workspace layout: navy sidebar, list on the left, open case on the right. Each case has a live chat with the agent (saved in `CaseMessage`, checked every 2 seconds), also shown in the agent workspace. Underwriters sign in at `/underwriter-login` and assign agents under New requests.
  - `features/underwriter/dashboard.ts` — filtering, sorting, and chart counts, tested in `tests/unit/underwriter-dashboard.test.ts`.
  - `services/decision.service.ts`, `schemas/decision.schema.ts` — decision rules and risk level, tested in `tests/unit/decision.service.test.ts`.
  - `features/underwriter/data.ts` — the only data access for these screens; it maps repository cases to `QuoteCase` and requires an underwriter session. Sample cafés come from `prisma/demo-cases.sql`.

- **Member 2 — Customer quote persistence (A1, A4)**
  - PostgreSQL-backed create, list, detail, request-review, and purchase routes.
  - Guest ownership uses an opaque browser cookie. Purchase writes the status and purchase row in a single transaction.

- **Member 2 — Underwriter API (A3, U1, U2)**
  - Database-backed admin sessions and role checks for the pending queue, referral detail, and decisions.
  - Pending referrals can be approved, declined, or counter-offered once. The customer reads the same decision and note.
  - `docs/api.md` documents the requests and responses for both views.

- **Agent API**
  - Admins can assign submitted referrals to an agent before handoff.
  - Agents can read their assigned cases and forward them with an internal note.
  - The underwriter queue and decisions require a forwarded referral.
  - The agent dashboard at `/agent` shows assigned cases, clients, incoming requests, and saved outgoing handoffs.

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
- Customer screens use the HTTP client in `quoteService.ts`. API handlers validate input and delegate to the server pricing service and quote repository.

## Session Notes

- Boundaries used: revenue loading starts above RM 250,000; referral above RM 1,000,000; staff loading from 6; referral above 15.
- Home is a hub (not the full form). Form is `/quote/new`; result is `/quote/[id]`.
- `/quote/new` is a multi-step questionnaire (sections A–E from `cafe-insurance-questionnaire.md`) before Get quote. Only IN ENGINE fields (staff, revenue, construction, fryer) plus the E7 declaration are required for submit; other answers are UI-only until pricing rules and DB columns exist. Mixed construction maps to WOOD for the current engine.
