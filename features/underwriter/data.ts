import "server-only";

import type { QuoteCase } from "@/features/underwriter/types";
import * as quotes from "@/repositories/quote.repository";
import type { QuoteRecord } from "@/repositories/quote.repository";
import type { Decision } from "@/schemas/decision.schema";
import { underwriterBriefSchema } from "@/schemas/underwriter-summary.schema";
import { applyDecision, DecisionError } from "@/services/decision.service";
import { parseReference, toReference } from "@/services/quote.server";
import { summarizeForUnderwriter } from "@/services/underwriter-summary.service";
import type { PriceFactor } from "@/types/quote";

/**
 * The only place the underwriter screens touch data: referred quotes and
 * decisions in PostgreSQL. There is no sign-in yet, so every decision is
 * recorded against the demo underwriter.
 */
export const DEMO_UNDERWRITER_EMAIL = "underwriter@example.test";

/** The database requires a note on every review; approvals have none on screen. */
export const APPROVAL_NOTE = "Approved at the quoted price.";

/** Reads a stored brief, ignoring one that no longer matches the schema. */
function parseStoredSummary(value: unknown) {
  if (value === null || value === undefined) return null;
  const parsed = underwriterBriefSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

/** Maps a quote row to the case shape the underwriter screens use. */
export function toQuoteCase(row: QuoteRecord): QuoteCase {
  const price = Number(row.price);
  const counterOffer =
    row.counterOfferPrice === null ? null : Number(row.counterOfferPrice);
  const finalPrice =
    row.reviewDecision === "COUNTER_OFFERED"
      ? counterOffer
      : row.reviewDecision === "APPROVED"
        ? price
        : null;

  return {
    id: toReference(row.referenceNumber),
    businessName: row.cafeName,
    input: {
      buildingType: row.buildingType,
      staffCount: row.staffCount,
      hasFryer: row.hasFryer,
      annualRevenue: Number(row.annualRevenue),
    },
    result: {
      decision: row.pricingDecision,
      price,
      factors: row.factors as PriceFactor[],
      referReasons: row.referReasons,
    },
    status: row.status,
    createdAt: (row.reviewRequestedAt ?? row.createdAt).toISOString(),
    finalPrice,
    underwriterNote:
      row.reviewDecision === "APPROVED" && row.reviewNote === APPROVAL_NOTE
        ? null
        : row.reviewNote,
    decidedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    aiSummary: parseStoredSummary(row.aiSummary),
    aiSummaryAt: row.aiSummaryAt ? row.aiSummaryAt.toISOString() : null,
  };
}

/** Cases waiting for an underwriter, plus those an underwriter has decided. */
export async function listCases(): Promise<QuoteCase[]> {
  const rows = await quotes.listUnderwriterCases();
  return rows
    .map(toQuoteCase)
    .filter((quote) => quote.status === "REFERRED" || quote.decidedAt !== null);
}

export async function getCase(id: string): Promise<QuoteCase | null> {
  const reference = parseReference(id);
  if (reference === null) return null;
  const row = await quotes.findQuoteByReference(reference);
  // Only referred cases belong to the underwriter.
  return row && row.pricingDecision === "REFER" ? toQuoteCase(row) : null;
}

export async function saveDecision(
  id: string,
  decision: Decision,
): Promise<QuoteCase> {
  const reference = parseReference(id);
  const row =
    reference === null ? null : await quotes.findQuoteByReference(reference);
  if (!row || row.pricingDecision !== "REFER") {
    throw new DecisionError("This case could not be found.");
  }

  // Runs the decision rules (status must be REFERRED, counter-offer must differ).
  const decided = applyDecision(toQuoteCase(row), decision);
  if (
    decided.status !== "APPROVED" &&
    decided.status !== "COUNTER_OFFERED" &&
    decided.status !== "DECLINED"
  ) {
    throw new DecisionError("This decision could not be applied.");
  }

  const reviewer = await quotes.findOrCreateUser(
    DEMO_UNDERWRITER_EMAIL,
    "ADMIN",
  );
  const saved = await quotes.recordDecision(row.id, {
    status: decided.status,
    reviewerId: reviewer.id,
    reviewNote: decided.underwriterNote ?? APPROVAL_NOTE,
    counterOfferPrice:
      decided.status === "COUNTER_OFFERED" ? decided.finalPrice : null,
    reviewedAt: decided.decidedAt ? new Date(decided.decidedAt) : new Date(),
  });
  if (!saved) {
    throw new DecisionError("This case is no longer waiting for a decision.");
  }
  return toQuoteCase(saved);
}

/**
 * Asks Claude Haiku for a brief on a referred case and saves it. There is no
 * customer chat yet, so the brief is built from the answers and the pricing
 * result; pass a conversation here once the chat exists.
 */
export async function generateCaseSummary(id: string): Promise<QuoteCase> {
  const reference = parseReference(id);
  const row =
    reference === null ? null : await quotes.findQuoteByReference(reference);
  if (!row || row.pricingDecision !== "REFER") {
    throw new DecisionError("This case could not be found.");
  }
  const current = toQuoteCase(row);
  const brief = await summarizeForUnderwriter({
    cafeName: current.businessName,
    input: current.input,
    priceResult: current.result,
    conversation: [],
  });
  return toQuoteCase(await quotes.saveAiSummary(row.id, brief));
}
