import "server-only";

import { redirect } from "next/navigation";

import type { QuoteCase } from "@/features/underwriter/types";
import { currentAdmin } from "@/lib/admin-session";
import { listCaseMessages } from "@/repositories/case-message.repository";
import {
  listAgentIntake,
  listAgents,
  listUnderwriterReferrals,
  recordDecision,
  saveCaseSummary,
} from "@/repositories/quote.repository";
import type { Decision } from "@/schemas/decision.schema";
import { underwriterBriefSchema } from "@/schemas/underwriter-summary.schema";
import { applyDecision, DecisionError } from "@/services/decision.service";
import { summarizeForUnderwriter } from "@/services/underwriter-summary.service";
import type { AgentCase, ReviewDecision } from "@/types/quote";

/** The only place the underwriter screens touch data. */

export const LOGIN_PATH = "/underwriter-login";

async function requireUnderwriter() {
  return (await currentAdmin()) ?? redirect(LOGIN_PATH);
}

/** Reads a saved brief, ignoring one that no longer matches the schema. */
function parseCaseSummary(value: unknown) {
  if (value === null || value === undefined) return null;
  const parsed = underwriterBriefSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function toQuoteCase(quote: AgentCase): QuoteCase {
  return {
    id: quote.id,
    reference: quote.reference ?? quote.id.slice(0, 8).toUpperCase(),
    clientId: quote.client.id,
    businessName: quote.cafeName,
    input: quote.input,
    result: {
      decision: "REFER",
      price: quote.price,
      factors: quote.factors,
      referReasons: quote.referReasons,
    },
    status: quote.status,
    // Every case here was submitted for review, so this is always set.
    createdAt: quote.reviewRequestedAt ?? quote.forwardedAt ?? "",
    agentNote: quote.agentNote,
    finalPrice: quote.underwriterPrice ?? null,
    underwriterNote: quote.underwriterNote ?? null,
    decidedAt: quote.reviewedAt ?? null,
    caseSummary: parseCaseSummary(quote.caseSummary),
    caseSummaryAt: quote.caseSummaryAt ?? null,
  };
}

/** Cases agents have forwarded: waiting for a decision, and decided. */
export async function listCases(): Promise<QuoteCase[]> {
  await requireUnderwriter();
  return (await listUnderwriterReferrals()).map(toQuoteCase);
}

export async function getCase(id: string): Promise<QuoteCase | null> {
  return (await listCases()).find((quote) => quote.id === id) ?? null;
}

/** Customer requests an agent has not forwarded yet, and who can take them. */
export async function listRequests() {
  await requireUnderwriter();
  const [requests, agents] = await Promise.all([
    listAgentIntake(),
    listAgents(),
  ]);
  return { requests, agents };
}

export function toReviewDecision(decision: Decision): ReviewDecision {
  switch (decision.type) {
    case "APPROVE":
      // The customer sees a note with every decision, and Accept doesn't ask for one.
      return {
        action: "APPROVED",
        note: "Your cover is approved at the price we showed you.",
      };
    case "COUNTER_OFFER":
      return {
        action: "COUNTER_OFFERED",
        price: decision.price,
        note: decision.note,
      };
    case "DECLINE":
      return { action: "DECLINED", note: decision.note };
  }
}

export async function saveDecision(
  id: string,
  decision: Decision,
): Promise<void> {
  const admin = await currentAdmin();
  if (!admin) {
    throw new DecisionError("Your session expired. Sign in again to decide.");
  }
  const quote = await getCase(id);
  if (!quote) throw new DecisionError("This case could not be found.");

  // Checks the rules. The repository then saves only if the case is still waiting.
  applyDecision(quote, decision);
  const saved = await recordDecision(admin.id, id, toReviewDecision(decision));
  if (saved === null || saved === "conflict") {
    throw new DecisionError("This case is no longer waiting for a decision.");
  }
}

/**
 * Builds the rule-based brief for a forwarded case and saves it. The agent's
 * note and the agent's chat messages are scanned for safety measures and
 * customer requests.
 */
export async function generateCaseSummary(id: string): Promise<void> {
  const quote = await getCase(id);
  if (!quote) throw new DecisionError("This case could not be found.");

  const messages = await listCaseMessages(quote.id);
  const brief = summarizeForUnderwriter({
    cafeName: quote.businessName,
    input: quote.input,
    priceResult: quote.result,
    notes: [
      ...(quote.agentNote ? [quote.agentNote] : []),
      ...messages.filter((m) => m.from === "AGENT").map((m) => m.text),
    ],
  });
  if (!(await saveCaseSummary(quote.id, brief))) {
    throw new DecisionError("This case could not be found.");
  }
}
