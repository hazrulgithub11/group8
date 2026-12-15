"use server";

import Anthropic, { CredentialsError } from "@anthropic-ai/sdk";
import { revalidatePath } from "next/cache";

import { generateCaseSummary, saveDecision } from "@/features/underwriter/data";
import { decisionSchema } from "@/schemas/decision.schema";
import { DecisionError } from "@/services/decision.service";
import { SummaryUnavailableError } from "@/services/underwriter-summary.service";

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

/** Generates (or refreshes) the Claude Haiku brief for a referred case. */
export async function summarizeCase(id: string): Promise<SummaryResult> {
  try {
    await generateCaseSummary(id);
  } catch (error) {
    if (
      error instanceof DecisionError ||
      error instanceof SummaryUnavailableError
    ) {
      return { error: error.message };
    }
    if (
      error instanceof CredentialsError ||
      error instanceof Anthropic.AuthenticationError
    ) {
      return {
        error: "AI summaries need ANTHROPIC_API_KEY in your .env file.",
      };
    }
    if (error instanceof Anthropic.APIError) {
      return {
        error: "The summary service didn't respond. Try again shortly.",
      };
    }
    console.error("Could not generate the AI summary", error);
    return { error: "The summary could not be generated. Try again." };
  }

  revalidatePath("/underwriter", "layout");
  return { error: null };
}
