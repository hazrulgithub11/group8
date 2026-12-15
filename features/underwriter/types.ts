import type { PriceResult, QuoteInput, QuoteStatus } from "@/types/quote";

/**
 * A saved quote as the underwriter screens need it.
 * Proposed shape for the quote table; move to types/quote.ts once agreed.
 */
export type QuoteCase = {
  id: string;
  /** Identifies the customer, so one client's cases group together. */
  clientId: string;
  businessName: string;
  input: QuoteInput;
  result: PriceResult;
  status: QuoteStatus;
  /** ISO date-time of when the customer submitted the questionnaire. */
  createdAt: string;
  /** Yearly price in RM the customer can buy at. Null until accepted or countered. */
  finalPrice: number | null;
  /** Reason or note shown to the customer. Null when none was given. */
  underwriterNote: string | null;
  decidedAt: string | null;
};

export type RiskLevel = "MEDIUM" | "HIGH";
