"use server";

import { revalidatePath } from "next/cache";

import { generateCaseSummary, saveDecision } from "@/features/underwriter/data";
import { decisionSchema } from "@/schemas/decision.schema";
import { DecisionError } from "@/services/decision.service";

export type DecideResult = { error: string | null };

export async function decideCase(
  id: string,
  input: unknown,
): Promise<DecideResult> {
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

export type SummaryResult = { error: string | null };

/** Builds (or refreshes) the rule-based brief for a referred case. */
export async function summarizeCase(id: string): Promise<SummaryResult> {
  try {
    await generateCaseSummary(id);
  } catch (error) {
    if (error instanceof DecisionError) {
      return { error: error.message };
    }
    console.error("Could not build the case summary", error);
    return { error: "The summary could not be built. Try again." };
  }

  revalidatePath("/underwriter", "layout");
  return { error: null };
}
