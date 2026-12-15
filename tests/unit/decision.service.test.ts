import { describe, expect, it } from "vitest";

import type { QuoteCase } from "@/features/underwriter/types";
import { decisionSchema } from "@/schemas/decision.schema";
import {
  applyDecision,
  DecisionError,
  getRiskLevel,
} from "@/services/decision.service";
import { priceQuote } from "@/services/pricing.service";
import type { QuoteInput, QuoteStatus } from "@/types/quote";

const input: QuoteInput = {
  buildingType: "WOOD",
  staffCount: 4,
  hasFryer: true,
  annualRevenue: 200_000,
};

const referred: QuoteCase = {
  id: "Q-1",
  reference: "Q-1",
  clientId: "c1",
  agentNote: null,
  businessName: "Test Café",
  input,
  result: priceQuote(input),
  status: "REFERRED",
  createdAt: "2026-12-15T01:00:00.000Z",
  finalPrice: null,
  underwriterNote: null,
  decidedAt: null,
  caseSummary: null,
  caseSummaryAt: null,
};
const now = new Date("2026-12-15T03:00:00.000Z");

describe("applyDecision", () => {
  it("accepts at the suggested price", () => {
    expect(applyDecision(referred, { type: "APPROVE" }, now)).toMatchObject({
      status: "APPROVED",
      finalPrice: 1_450,
      underwriterNote: null,
      decidedAt: now.toISOString(),
    });
  });

  it("counter-offers a different price with a note", () => {
    const decision = {
      type: "COUNTER_OFFER",
      price: 1_800,
      note: "No fire suppression",
    } as const;
    expect(applyDecision(referred, decision, now)).toMatchObject({
      status: "COUNTER_OFFERED",
      finalPrice: 1_800,
      underwriterNote: "No fire suppression",
    });
  });

  it("declines with a reason and leaves no price to buy", () => {
    expect(
      applyDecision(referred, { type: "DECLINE", note: "Fire risk" }, now),
    ).toMatchObject({
      status: "DECLINED",
      finalPrice: null,
      underwriterNote: "Fire risk",
    });
  });

  it("rejects a counter-offer equal to the suggested price", () => {
    expect(() =>
      applyDecision(
        referred,
        { type: "COUNTER_OFFER", price: 1_450, note: "Same" },
        now,
      ),
    ).toThrow(DecisionError);
  });

  it.each<QuoteStatus>([
    "QUOTED",
    "APPROVED",
    "COUNTER_OFFERED",
    "DECLINED",
    "BOUGHT",
  ])("refuses to decide a case that is %s", (status) => {
    expect(() =>
      applyDecision({ ...referred, status }, { type: "APPROVE" }, now),
    ).toThrow(DecisionError);
  });

  it("does not change the original case", () => {
    applyDecision(referred, { type: "APPROVE" }, now);
    expect(referred.status).toBe("REFERRED");
  });
});

describe("decisionSchema", () => {
  it.each([
    ["an unknown decision", { type: "MAYBE" }],
    ["a decline without a reason", { type: "DECLINE", note: "  " }],
    [
      "a counter-offer without a note",
      { type: "COUNTER_OFFER", price: 900, note: "" },
    ],
    [
      "a counter-offer without a price",
      { type: "COUNTER_OFFER", price: Number.NaN, note: "x" },
    ],
    ["a zero price", { type: "COUNTER_OFFER", price: 0, note: "x" }],
    ["a negative price", { type: "COUNTER_OFFER", price: -5, note: "x" }],
  ])("rejects %s", (_name, decision) => {
    expect(decisionSchema.safeParse(decision).success).toBe(false);
  });

  it("rounds the price to whole sen", () => {
    expect(
      decisionSchema.parse({
        type: "COUNTER_OFFER",
        price: 1_500.456,
        note: "x",
      }),
    ).toMatchObject({ price: 1_500.46 });
  });
});

describe("getRiskLevel", () => {
  it("is medium for one referral reason and high for two or more", () => {
    expect(getRiskLevel(referred.result)).toBe("MEDIUM");
    expect(getRiskLevel(priceQuote({ ...input, staffCount: 20 }))).toBe("HIGH");
  });
});
