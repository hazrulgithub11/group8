import "server-only";

import { redirect } from "next/navigation";

import type { QuoteCase } from "@/features/underwriter/types";
import { currentAdmin } from "@/lib/admin-session";
import {
  listAgentIntake,
  listAgents,
  listUnderwriterReferrals,
  recordDecision,
} from "@/repositories/quote.repository";
import type { Decision } from "@/schemas/decision.schema";
import { applyDecision, DecisionError } from "@/services/decision.service";
import type { AgentCase, ReviewDecision } from "@/types/quote";

/** The only place the underwriter screens touch data. */

export const LOGIN_PATH = "/underwriter-login";

async function requireUnderwriter() {
  return (await currentAdmin()) ?? redirect(LOGIN_PATH);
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
