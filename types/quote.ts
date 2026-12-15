/**
 * Shared quote types agreed by the team (see the "Quote and Buy" requirements).
 * Other layers (API, customer screens, underwriter screens) import from here.
 */

export type BuildingType = "CONCRETE" | "WOOD";

export type QuoteInput = {
  buildingType: BuildingType;
  staffCount: number;
  hasFryer: boolean;
  annualRevenue: number;
};

export type PriceDecision = "AUTO_QUOTE" | "REFER";

export type PriceFactor = {
  label: string;
  /** Effect on the yearly price in RM (positive adds to the base). */
  amount: number;
};

export type PriceResult = {
  decision: PriceDecision;
  /** Yearly price in RM. Indicative only when the case is referred. */
  price: number;
  factors: PriceFactor[];
  referReasons: string[];
};

export type QuoteStatus =
  | "QUOTED"
  | "REFERRED"
  | "APPROVED"
  | "COUNTER_OFFERED"
  | "DECLINED"
  | "BOUGHT";

export type SavedQuote = {
  id: string;
  /** Short case number to show people, such as Q-1100. */
  reference?: string;
  cafeName: string;
  createdAt: string;
  purchasedAt?: string;
  reviewRequestedAt?: string;
  forwardedAt?: string;
  reviewedAt?: string;
  reviewDecision?: ReviewDecision["action"];
  input: QuoteInput;
  status: QuoteStatus;
  price: number;
  underwriterPrice?: number;
  underwriterNote?: string;
  factors: PriceFactor[];
  referReasons: string[];
};

export type StaffCase = SavedQuote & {
  assignedAgentId: string | null;
  agentAssignedAt: string | null;
  agentNote: string | null;
};

export type AgentCase = StaffCase & {
  client: { id: string; email?: string };
  /** Saved rule-based brief for the underwriter, unchecked JSON. */
  caseSummary?: unknown;
  caseSummaryAt?: string | null;
};

export type ReviewDecision =
  | { action: "APPROVED" | "DECLINED"; note: string }
  | { action: "COUNTER_OFFERED"; note: string; price: number };
