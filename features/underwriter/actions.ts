"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { generateCaseSummary, saveDecision } from "@/features/underwriter/data";
import { currentAdmin } from "@/lib/admin-session";
import { assignReferral } from "@/repositories/quote.repository";
import { decisionSchema } from "@/schemas/decision.schema";
import { DecisionError } from "@/services/decision.service";

export type ActionResult = { error: string | null };

export async function decideCase(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const parsed = decisionSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your decision." };
  }

  try {
    await saveDecision(id, parsed.data);
  } catch (error) {
    if (error instanceof DecisionError) return { error: error.message };
    console.error("Could not save underwriter decision", error);
    return { error: "The decision was not saved. Try again." };
  }

  revalidatePath("/underwriter", "layout");
  return { error: null };
}

const assignment = z.object({ id: z.uuid(), agentId: z.uuid() });

export async function assignAgent(
  id: string,
  agentId: string,
): Promise<ActionResult> {
  if (!(await currentAdmin())) {
    return { error: "Your session expired. Sign in again." };
  }
  const parsed = assignment.safeParse({ id, agentId });
  if (!parsed.success) return { error: "Choose an agent." };

  let result;
  try {
    result = await assignReferral(parsed.data.id, parsed.data.agentId);
  } catch (error) {
    console.error("Could not assign an agent", error);
    return { error: "The agent was not assigned. Try again." };
  }
  if (result === "agent-not-found") {
    return { error: "That agent could not be found." };
  }
  if (result === null || result === "conflict") {
    return {
      error: "An agent has already sent this case on. Refresh the page.",
    };
  }
  revalidatePath("/underwriter", "layout");
  return { error: null };
}

/** Builds (or refreshes) the rule-based brief for a case. */
export async function summarizeCase(id: string): Promise<ActionResult> {
  try {
    await generateCaseSummary(id);
  } catch (error) {
    if (error instanceof DecisionError) return { error: error.message };
    console.error("Could not build the case summary", error);
    return { error: "The summary could not be built. Try again." };
  }

  revalidatePath("/underwriter", "layout");
  return { error: null };
}
