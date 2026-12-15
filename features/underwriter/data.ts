import { createMockCases } from "@/features/underwriter/mock-cases";
import type { QuoteCase } from "@/features/underwriter/types";
import type { Decision } from "@/schemas/decision.schema";
import { applyDecision, DecisionError } from "@/services/decision.service";

/**
 * The only place the underwriter screens touch data.
 * Currently in-memory mock data that resets when the server restarts.
 * To go live, replace the three function bodies with repository calls.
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
