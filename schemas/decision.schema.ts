import { z } from "zod";

const requiredText = (message: string) =>
  z
    .string({ error: message })
    .trim()
    .min(1, message)
    .max(500, "Keep it under 500 characters");

/** Validates an underwriter's decision before it reaches the decision rules. */
export const decisionSchema = z.discriminatedUnion(
  "type",
  [
    z.object({ type: z.literal("APPROVE") }),
    z.object({
      type: z.literal("COUNTER_OFFER"),
      price: z
        .number({ error: "Enter the yearly price you want to offer" })
        .min(1, "The price must be at least RM 1")
        .max(1_000_000, "The price looks too large")
        .transform((price) => Math.round(price * 100) / 100),
      note: requiredText(
        "Add a note so the customer knows why the price changed",
      ),
    }),
    z.object({
      type: z.literal("DECLINE"),
      note: requiredText("Add a reason so the customer knows why"),
    }),
  ],
  { error: "Choose accept, counter-offer or decline" },
);

export type Decision = z.infer<typeof decisionSchema>;
