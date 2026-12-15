import { z } from "zod";

import { quoteInputSchema } from "@/schemas/quote.schema";

/** One turn of the customer's chat with the quote assistant. */
export const conversationTurnSchema = z.object({
  role: z.enum(["customer", "assistant"], {
    error: "Each message needs a role of customer or assistant",
  }),
  text: z
    .string({ error: "Each message needs text" })
    .trim()
    .min(1, "Messages cannot be empty")
    .max(4_000, "Keep each message under 4,000 characters"),
});

/** Request body for POST /api/underwriter-summary. */
export const summaryRequestSchema = z.object({
  cafeName: z.string().trim().min(1).max(120).optional(),
  input: quoteInputSchema,
  conversation: z
    .array(conversationTurnSchema)
    .min(1, "Send at least one message to summarize")
    .max(100, "The conversation is too long to summarize"),
});

export type ConversationTurn = z.infer<typeof conversationTurnSchema>;
export type SummaryRequest = z.infer<typeof summaryRequestSchema>;

/**
 * What Claude Haiku returns: a brief an underwriter can act on without
 * reading the whole chat. Kept free of min/max limits so it works with
 * structured outputs.
 */
export const underwriterBriefSchema = z.object({
  headline: z
    .string()
    .describe(
      "One sentence: who the customer is and why the case was referred",
    ),
  businessSummary: z
    .string()
    .describe(
      "2 to 4 sentences describing the business, from the chat and the answers",
    ),
  riskFlags: z
    .array(
      z.object({
        factor: z
          .string()
          .describe(
            "Short name of the risk, e.g. Deep fryer in a timber building",
          ),
        detail: z
          .string()
          .describe("What the customer said or answered about it"),
        severity: z.enum(["LOW", "MEDIUM", "HIGH"]),
      }),
    )
    .describe("Every risk the underwriter should weigh, most severe first"),
  mitigations: z
    .array(z.string())
    .describe(
      "Safety measures the customer mentioned, e.g. a fire extinguisher by the fryer. Empty if none",
    ),
  customerRequests: z
    .array(z.string())
    .describe(
      "Anything the customer asked for, e.g. a lower price or a call back. Empty if none",
    ),
  openQuestions: z
    .array(z.string())
    .describe(
      "Facts the underwriter still needs before deciding. Empty if none",
    ),
  suggestedAction: z.enum([
    "APPROVE",
    "COUNTER_OFFER",
    "DECLINE",
    "NEEDS_MORE_INFO",
  ]),
  suggestedActionReason: z
    .string()
    .describe("One or two sentences explaining the suggested action"),
});

export type UnderwriterBrief = z.infer<typeof underwriterBriefSchema>;
