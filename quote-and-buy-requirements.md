# Quote and Buy: requirements and team tasks

*15 Dec 2026 · Meorez*

## Requirements

The app gives a café owner an instant quote and sends risky cases to a human underwriter. The C, U and P items come from the Problem B brief. The A items are our proposed additions.

| ID | Requirement | Priority |
|---|---|---|
| C1 | Short questionnaire: building type, staff, kitchen with a fryer, yearly revenue | Must |
| C2 | Quote page with the price and a clear Buy or Request review result | Must |
| U1 | List of cases the system couldn't price | Must |
| U2 | Accept, decline, or offer a different price with a note | Must |
| P1 | Pricing rules module: base price plus or minus risk factors | Must |
| P2 | Unit tests for the pricing rules | Must |
| P3 | Auto-quote or refer rule, e.g. revenue over a limit, or a fryer in a wooden building | Must |
| A1 | Quotes are saved, so both views show the same case | Must (assumed) |
| A2 | Customer sees the underwriter's decision and note, and can buy an approved price | Must (assumed) |
| A3 | Only the underwriter (existing ADMIN role) can open the case list and decide | Must (assumed) |
| A4 | Buy only records the purchase; no real payment | Must (assumed) |
| B1 | Customer types free text and AI fills in the form | Bonus |
| B2 | "Why this price?" view showing each factor's effect | Bonus |
| B3 | Basic and Premium cover side by side | Bonus |

## Starter pricing rules

These numbers are placeholders we made up so work can start; the brief gives none. The base price is RM 1,000 a year, and each percentage applies to that base.

| Factor | Effect on price | Refer to underwriter? |
|---|---|---|
| Wooden building | +25% | Only with a fryer |
| Kitchen with a fryer | +20% | Only in a wooden building |
| Staff 6 to 15 | +10% | No |
| Staff over 15 | +10% | Yes |
| Revenue RM 250,001 to 1,000,000 | +15% | No |
| Revenue over RM 1,000,000 | +15% | Yes |

Premium cover (B3) costs 1.5 times Basic.

**Example:** a concrete building, 3 staff, a fryer and RM 200,000 revenue gives an instant quote of RM 1,200.

## Task split

Each member owns one layer, so all four can work in parallel. Replace the member numbers with names.

| Member | Owns | Tasks | Done when | Then bonus |
|---|---|---|---|---|
| 1 | Pricing engine (P1, P2, P3) | Price and refer functions in `services/`, input checks in `schemas/`, Vitest tests in `tests/unit/` | Tests pass for every factor, limit and refer rule | B2 factor breakdown |
| 2 | Data and API (A1, A3, A4) | Quote table in Prisma, repository, API routes for create, list, decide and buy; seed an underwriter and sample cases | Both screens can read and write real quotes, with role checks and API tests | B1 AI form filling (server side) |
| 3 | Customer screens (C1, C2, A2) | Questionnaire, quote page, Buy and Request review buttons, decision status | Mia can go from form to purchase, including after a review | B3 cover comparison, B2 view |
| 4 | Underwriter screens and delivery (U1, U2) | Case list, case detail, accept, decline or counter-offer with note; fill `context/` files; README and demo script | A referred case can be decided and Mia sees the result | B1 free-text box |

## Order of work

Agree the shared types below before anyone builds, so the screens can use mock data until the API is ready.

1. **All four:** confirm the pricing numbers and types. Member 4 records them in `context/project-overview.md`; the Prisma schema asks for this before new tables.
2. **In parallel:** each member builds on their own branch.
3. **Together:** merge, then run Mia's simple case and a wooden-building fryer case end to end.
4. **Only after that:** bonus items.

## Shared types

```ts
type QuoteInput = {
  buildingType: "CONCRETE" | "WOOD";
  staffCount: number;
  hasFryer: boolean;
  annualRevenue: number;
};

type PriceResult = {
  decision: "AUTO_QUOTE" | "REFER";
  price: number; // indicative only when referred
  factors: { label: string; amount: number }[];
  referReasons: string[];
};

type QuoteStatus =
  | "QUOTED" | "REFERRED" | "APPROVED"
  | "COUNTER_OFFERED" | "DECLINED" | "BOUGHT";
```
