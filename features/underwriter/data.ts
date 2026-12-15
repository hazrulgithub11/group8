import { createMockCases } from "@/features/underwriter/mock-cases";
import type { QuoteCase } from "@/features/underwriter/types";
import type { Decision } from "@/schemas/decision.schema";
import { applyDecision, DecisionError } from "@/services/decision.service";

/**
 * The only place the underwriter screens touch data.
 * Currently in-memory mock data that resets when the server restarts.
 *
 * To use the real database, replace the three function bodies below and keep
 * what they return. Nothing else in the underwriter pages needs to change,
 * apart from adding the staff sign-in. How SavedQuote maps to QuoteCase:
 *
 *   clientId        the customer's id (not in SavedQuote yet; without it
 *                   the Clients page cannot group cases)
 *   businessName    cafeName (must be each customer's own name)
 *   result          { decision: "REFER", price, factors, referReasons }
 *   createdAt       reviewRequestedAt, as an ISO date-time
 *   finalPrice      underwriterPrice ?? null
 *   underwriterNote underwriterNote ?? null
 *   decidedAt       reviewedAt ?? null, as an ISO date-time
 *
 * listCases must return waiting AND decided cases.
 * Decision types map to review actions: APPROVE is APPROVED, COUNTER_OFFER is
 * COUNTER_OFFERED, DECLINE is DECLINED. The review API needs a note for every
 * decision, but the Accept form does not ask for one, so send a default note.
 * Check the signed-in admin in every function, including saveDecision, and
 * throw DecisionError when the case has already been decided.
 */
const store = globalThis as typeof globalThis & {
  underwriterCases?: Map<string, QuoteCase>;
};

function cases(): Map<string, QuoteCase> {
  store.underwriterCases ??= new Map(
    createMockCases().map((quote) => [quote.id, quote]),
  );
  return store.underwriterCases;
}

/** Cases waiting for an underwriter, plus those an underwriter has decided. */
export async function listCases(): Promise<QuoteCase[]> {
  return [...cases().values()].filter(
    (quote) => quote.status === "REFERRED" || quote.decidedAt !== null,
  );
}

export async function getCase(id: string): Promise<QuoteCase | null> {
  return cases().get(id) ?? null;
}

export async function saveDecision(
  id: string,
  decision: Decision,
): Promise<QuoteCase> {
  const quote = cases().get(id);
  if (!quote) throw new DecisionError("This case could not be found.");
  const updated = applyDecision(quote, decision);
  cases().set(id, updated);
  return updated;
}
