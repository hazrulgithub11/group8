import { z } from "zod";

import type { QuoteInput } from "@/types/quote";

/** Validates the questionnaire answers before they reach the pricing rules. */
export const quoteInputSchema = z.object({
  buildingType: z.enum(["CONCRETE", "WOOD"], {
    error: "Building type must be CONCRETE or WOOD",
  }),
  staffCount: z
    .number({ error: "Staff count must be a number" })
    .int("Staff count must be a whole number")
    .min(0, "Staff count cannot be negative")
    .max(10_000, "Staff count looks too large"),
  hasFryer: z.boolean({ error: "Say whether the kitchen has a fryer" }),
  annualRevenue: z
    .number({ error: "Yearly revenue must be a number" })
    .min(0, "Yearly revenue cannot be negative"),
}) satisfies z.ZodType<QuoteInput>;

export type QuoteInputSchema = z.infer<typeof quoteInputSchema>;

/**
 * Parses unknown input (for example a request body) into a QuoteInput.
 * Throws a ZodError with readable messages when the input is invalid.
 */
export function parseQuoteInput(input: unknown): QuoteInput {
  return quoteInputSchema.parse(input);
}
