import type { UnderwriterBrief } from "@/schemas/underwriter-summary.schema";
import type { PriceResult, QuoteInput, QuoteStatus } from "@/types/quote";

/**
 * A saved quote as the underwriter screens need it.
 * features/underwriter/data.ts maps database cases to this shape.
 */
export type QuoteCase = {
  id: string;
  /** Short case number to show people, such as Q-1100. */
  reference: string;
  /** Identifies the customer, so one client's cases group together. */
  clientId: string;
  businessName: string;
  input: QuoteInput;
  result: PriceResult;
  status: QuoteStatus;
  /** ISO date-time of when the customer asked for a review. */
  createdAt: string;
  /** What the agent wrote when sending the case. Staff only. */
  agentNote: string | null;
  /** Yearly price in RM the customer can buy at. Null until accepted or countered. */
  finalPrice: number | null;
  /** Reason or note shown to the customer. Null when none was given. */
  underwriterNote: string | null;
  decidedAt: string | null;
  /** Rule-based brief for the underwriter. Null until one is generated. */
  caseSummary: UnderwriterBrief | null;
  caseSummaryAt: string | null;
};

export type RiskLevel = "MEDIUM" | "HIGH";
