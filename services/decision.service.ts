import type { QuoteCase, RiskLevel } from "@/features/underwriter/types";
import type { Decision } from "@/schemas/decision.schema";
import type { PriceResult } from "@/types/quote";

/** A decision the rules do not allow. The message is safe to show. */
export class DecisionError extends Error {
  override name = "DecisionError";
}

/** One referral reason is medium risk; two or more is high. */
export function getRiskLevel(result: PriceResult): RiskLevel {
  return result.referReasons.length >= 2 ? "HIGH" : "MEDIUM";
}

/**
 * Applies an underwriter's decision and returns the updated case.
 * The decision must already be validated with decisionSchema.
 * When saving to a database, also update only where status is REFERRED,
 * so two underwriters cannot both decide the same case.
 */
export function applyDecision(
  quote: QuoteCase,
  decision: Decision,
  now: Date = new Date(),
): QuoteCase {
  if (quote.status !== "REFERRED") {
    throw new DecisionError("This case is no longer waiting for a decision.");
  }

  const decidedAt = now.toISOString();

  switch (decision.type) {
    case "APPROVE":
      return {
        ...quote,
        status: "APPROVED",
        finalPrice: quote.result.price,
        underwriterNote: null,
        decidedAt,
      };
    case "COUNTER_OFFER":
      if (decision.price === quote.result.price) {
        throw new DecisionError(
          "That is the suggested price. Enter a different price, or accept the case instead.",
        );
      }
      return {
        ...quote,
        status: "COUNTER_OFFERED",
        finalPrice: decision.price,
        underwriterNote: decision.note,
        decidedAt,
      };
    case "DECLINE":
      return {
        ...quote,
        status: "DECLINED",
        finalPrice: null,
        underwriterNote: decision.note,
        decidedAt,
      };
  }
}
