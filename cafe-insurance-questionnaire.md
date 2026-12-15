# Café insurance proposal questionnaire

Insurer-style questions for a café fire and business policy, grouped by what an underwriter checks. Each answer is tagged with its effect on the policy. Questions marked **IN ENGINE** are priced today; the rest are proposed and need team agreement and new pricing rules.

## Legend

| Tag | Meaning |
|---|---|
| **ACCEPT** | No change |
| **DISCOUNT** | Lowers premium |
| **LOAD** | Raises premium |
| **REFER** | Underwriter decides |
| **DECLINE** | Outside appetite |
| **INFO** | Needed for the policy, no price effect |

## A. Business details (who and what is insured)

| # | Question | Answer type | Effect on policy |
|---|---|---|---|
| A1 | Business name, SSM registration number | Text | **INFO**: named insured on the policy |
| A2 | Premises address and postcode | Text | **REFER** if in a known flood zone |
| A3 | Type of business | Café / Bakery / Restaurant / Bar / Food stall | **ACCEPT** café, bakery; **REFER** restaurant; **DECLINE** bar or nightclub |
| A4 | Years in operation | New / under 2 / 2 to 5 / over 5 | **LOAD** new business; **DISCOUNT** over 5 years |
| A5 | Number of staff **(IN ENGINE)** | Number | 6 to 15 **LOAD** +10%; over 15 +10% **REFER** |
| A6 | Yearly revenue (RM) **(IN ENGINE)** | RM amount | RM 250,001 to 1M **LOAD** +15%; over RM 1M +15% **REFER** |
| A7 | Opening hours | Day only / Until midnight / 24 hours | **LOAD** 24-hour operation |

## B. Premises (fire and property risk)

| # | Question | Answer type | Effect on policy |
|---|---|---|---|
| B1 | Building construction **(IN ENGINE)** | Concrete or brick / Wood / Mixed | Wood **LOAD** +25%; Mixed **REFER** |
| B2 | Roof material | Concrete / Metal / Attap or thatch | **DECLINE** attap or thatch roof |
| B3 | Building age | Under 20 / 20 to 40 / over 40 years | **REFER** over 40 years (old wiring) |
| B4 | Do you own or rent the premises? | Own / Rent | **INFO**: rent means cover contents only, not building |
| B5 | Location type | Standalone / Shoplot / Mall / Food court | **DISCOUNT** mall (building sprinklers) |
| B6 | What is next door? | Shops / Homes / Workshop or petrol station | **REFER** workshop, petrol station or other hazardous neighbour |
| B7 | Has the premises flooded in the last 5 years? | Yes / No | **REFER** yes, flood may be excluded |

## C. Kitchen and cooking (main fire hazard)

| # | Question | Answer type | Effect on policy |
|---|---|---|---|
| C1 | Does the kitchen have a deep fryer? **(IN ENGINE)** | Yes / No | **LOAD** +20%; **REFER** with a wooden building |
| C2 | Number of deep fryers | Number | **REFER** more than 2 |
| C3 | Cooking fuel | Electric / Piped gas / LPG tanks | **LOAD** LPG tanks stored on site |
| C4 | Open-flame cooking (wok burner, charcoal grill) | Yes / No | **LOAD** yes; **REFER** with a wooden building |
| C5 | How often is the kitchen hood and duct cleaned? | Monthly / Quarterly / Yearly / Never | **REFER** yearly or never (grease fires) |

## D. Fire safety and security (reduces risk)

| # | Question | Answer type | Effect on policy |
|---|---|---|---|
| D1 | Fire extinguishers serviced in the last 12 months? | Yes / No | **DECLINE** none on site; **REFER** not serviced |
| D2 | Kitchen fire suppression system over the hood | Yes / No | **DISCOUNT** yes; can clear a fryer refer |
| D3 | Smoke detectors or fire alarm | Yes / No | **DISCOUNT** yes |
| D4 | Sprinklers | Yes / No | **DISCOUNT** yes |
| D5 | Valid Bomba fire certificate (FC) | Yes / No / Not required | **REFER** no |
| D6 | Security: CCTV, alarm, grilles | Tick all that apply | **DISCOUNT** for theft cover |

## E. Claims history and cover (what the policy pays)

| # | Question | Answer type | Effect on policy |
|---|---|---|---|
| E1 | Insurance claims in the last 3 years | 0 / 1 / 2 or more, with details | 1 claim **LOAD**; 2 or more **REFER**; fire claim **REFER** |
| E2 | Has an insurer ever declined or cancelled your policy? | Yes / No, with reason | **REFER** yes |
| E3 | Value of renovation, furniture and equipment (RM) | RM amount | **INFO**: sum insured; premium scales with it |
| E4 | Value of stock (RM) | RM amount | **INFO**: sum insured for stock |
| E5 | Cover needed | Fire / Burglary / Public liability / Business interruption | **INFO**: each adds its own premium |
| E6 | Cover level (bonus B3) | Basic / Premium | Premium = 1.5 × Basic |
| E7 | Declaration: answers are true and complete | Checkbox (required) | **INFO**: false answers can void a claim |

## How this fits the app

The brief asks for a short questionnaire, so a good split is: ask the 4 **IN ENGINE** questions first for the instant quote, then show sections B to E as "Tell us more" before Buy or Request review. Each new question needs a rule in `config/pricing.ts` and `services/pricing.service.ts`, new `QuoteInput` fields, and new database columns (Member 2), so the team should agree on which ones to add. All loads and discounts here are proposals, not real insurer figures.

---
*Group8 · Quote and Buy · proposed questionnaire*
