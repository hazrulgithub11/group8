import { z } from "zod";
import type { ReviewDecision } from "@/types/quote";

const note = z.string().trim().min(1, "Enter a note for the customer.").max(2000);
const price = z.number().positive().max(999_999_999_999.99).refine(
  (amount) => Number(amount.toFixed(2)) === amount,
  "Enter a price with at most two decimal places.",
);

export const reviewDecisionSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.enum(["APPROVED", "DECLINED"]), note }),
  z.strictObject({ action: z.literal("COUNTER_OFFERED"), note, price }),
]) satisfies z.ZodType<ReviewDecision>;
