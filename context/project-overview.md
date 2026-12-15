# Café Cover (Group8) — Quote and Buy

## Overview

A quote-and-buy insurance app for small café owners. The owner answers four
questions and gets an instant yearly price they can buy straight away. Risky
cases are referred to a human underwriter, who accepts, declines or offers a
different price with a note; the owner sees that decision and can buy an
approved price. Full requirements: `quote-and-buy-requirements.md`.

## Goals

1. A simple café (e.g. concrete, 3 staff, fryer, RM 200,000) gets an instant quote of RM 1,200 and can buy it.
2. Risky cases (fryer in a wooden building, over 15 staff, revenue over RM 1,000,000) are referred, never auto-priced.
3. The customer and the underwriter always see the same saved case.

## Core User Flow

1. Customer completes the café questionnaire (sections A–E); IN ENGINE answers (building, staff, fryer, revenue) price the quote (C1).
2. The quote shows the price and either Buy or Request review (C2, P3).
3. Buy records the purchase; no real payment (A4).
4. Request review sends the case to the underwriter queue (U1).
5. Underwriter accepts, declines or counter-offers with a note (U2, A3).
6. Customer sees the decision and note in Your quotes and can buy an approved price (A2).

## Pricing (starter numbers, placeholders)

Base RM 1,000 a year; each percentage applies to the base.

| Factor | Effect | Refer? |
|---|---|---|
| Wooden building | +25% | Only with a fryer |
| Kitchen with a fryer | +20% | Only in a wooden building |
| Staff 6 to 15 | +10% | No |
| Staff over 15 | +10% | Yes |
| Revenue RM 250,001 to 1,000,000 | +15% | No |
| Revenue over RM 1,000,000 | +15% | Yes |

Premium cover (bonus B3) costs 1.5 × Basic. Shared types live in `types/quote.ts`.

## Scope

### In Scope

- Customer questionnaire, quote, buy and review request (C1, C2, A2)
- Underwriter case list and decisions (U1, U2), ADMIN role only (A3)
- Pricing rules module with unit tests (P1–P3)
- Saved quotes shared by both views (A1)

### Out of Scope

- Real payments
- Bonus items (B1 AI form filling, B3 cover comparison) until the core flow works end to end

## Success Criteria

1. Mia's simple case goes from form to purchase.
2. A wooden-building fryer case is referred, decided by the underwriter, and Mia sees the result and can buy.
3. Pricing unit tests pass for every factor, limit and refer rule.
