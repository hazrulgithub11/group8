import { describe, expect, it } from "vitest";

import { pricingConfig } from "@/config/pricing";
import {
  calculateFactors,
  FACTOR_LABELS,
  getPriceBreakdown,
  getReferReasons,
  priceQuote,
  REFER_REASONS,
  shouldRefer,
} from "@/services/pricing.service";
import type { QuoteInput } from "@/types/quote";

/** Lowest-risk café: no factors apply. */
const baseInput: QuoteInput = {
  buildingType: "CONCRETE",
  staffCount: 3,
  hasFryer: false,
  annualRevenue: 100_000,
};

const quote = (overrides: Partial<QuoteInput>) =>
  priceQuote({ ...baseInput, ...overrides });

describe("priceQuote: base price", () => {
  it("charges the RM 1,000 base with no factors for a low-risk café", () => {
    expect(quote({})).toEqual({
      decision: "AUTO_QUOTE",
      price: 1_000,
      factors: [],
      referReasons: [],
    });
  });

  it("matches the brief's example (concrete, 3 staff, fryer, RM 200,000) at RM 1,200", () => {
    const result = quote({ hasFryer: true, annualRevenue: 200_000 });
    expect(result.decision).toBe("AUTO_QUOTE");
    expect(result.price).toBe(1_200);
  });
});

describe("priceQuote: each factor", () => {
  it("adds 25% for a wooden building and does not refer without a fryer", () => {
    const result = quote({ buildingType: "WOOD" });
    expect(result.factors).toEqual([
      { label: FACTOR_LABELS.woodenBuilding, amount: 250 },
    ]);
    expect(result.price).toBe(1_250);
    expect(result.decision).toBe("AUTO_QUOTE");
  });

  it("adds 20% for a fryer and does not refer in a concrete building", () => {
    const result = quote({ hasFryer: true });
    expect(result.factors).toEqual([
      { label: FACTOR_LABELS.fryer, amount: 200 },
    ]);
    expect(result.price).toBe(1_200);
    expect(result.decision).toBe("AUTO_QUOTE");
  });

  it("adds 10% for 6 to 15 staff without referring", () => {
    const result = quote({ staffCount: 10 });
    expect(result.factors).toEqual([
      { label: FACTOR_LABELS.staffMedium, amount: 100 },
    ]);
    expect(result.price).toBe(1_100);
    expect(result.decision).toBe("AUTO_QUOTE");
  });

  it("adds 10% for over 15 staff and refers", () => {
    const result = quote({ staffCount: 20 });
    expect(result.factors).toEqual([
      { label: FACTOR_LABELS.staffLarge, amount: 100 },
    ]);
    expect(result.price).toBe(1_100);
    expect(result.decision).toBe("REFER");
    expect(result.referReasons).toEqual([REFER_REASONS.staffOverLimit]);
  });

  it("adds 15% for revenue RM 250,001 to 1,000,000 without referring", () => {
    const result = quote({ annualRevenue: 500_000 });
    expect(result.factors).toEqual([
      { label: FACTOR_LABELS.revenueMedium, amount: 150 },
    ]);
    expect(result.price).toBe(1_150);
    expect(result.decision).toBe("AUTO_QUOTE");
  });

  it("adds 15% for revenue over RM 1,000,000 and refers", () => {
    const result = quote({ annualRevenue: 2_000_000 });
    expect(result.factors).toEqual([
      { label: FACTOR_LABELS.revenueLarge, amount: 150 },
    ]);
    expect(result.price).toBe(1_150);
    expect(result.decision).toBe("REFER");
    expect(result.referReasons).toEqual([REFER_REASONS.revenueOverLimit]);
  });
});

describe("priceQuote: limits", () => {
  it.each([
    [0, 0, "AUTO_QUOTE"],
    [5, 0, "AUTO_QUOTE"],
    [6, 100, "AUTO_QUOTE"],
    [15, 100, "AUTO_QUOTE"],
    [16, 100, "REFER"],
  ] as const)(
    "%i staff adds RM %i and gives %s",
    (staffCount, extra, decision) => {
      const result = quote({ staffCount });
      expect(result.price).toBe(1_000 + extra);
      expect(result.decision).toBe(decision);
    },
  );

  it.each([
    [0, 0, "AUTO_QUOTE"],
    [250_000, 0, "AUTO_QUOTE"],
    [250_001, 150, "AUTO_QUOTE"],
    [1_000_000, 150, "AUTO_QUOTE"],
    [1_000_001, 150, "REFER"],
  ] as const)(
    "RM %i revenue adds RM %i and gives %s",
    (annualRevenue, extra, decision) => {
      const result = quote({ annualRevenue });
      expect(result.price).toBe(1_000 + extra);
      expect(result.decision).toBe(decision);
    },
  );

  it("handles fractional revenue just above a limit", () => {
    expect(quote({ annualRevenue: 250_000.5 }).price).toBe(1_150);
    expect(quote({ annualRevenue: 1_000_000.5 }).decision).toBe("REFER");
  });
});

describe("priceQuote: refer rules", () => {
  it("refers a fryer in a wooden building, still pricing both factors", () => {
    const result = quote({ buildingType: "WOOD", hasFryer: true });
    expect(result.decision).toBe("REFER");
    expect(result.referReasons).toEqual([REFER_REASONS.fryerInWoodenBuilding]);
    expect(result.price).toBe(1_450);
  });

  it("lists every refer reason and stacks every factor in the worst case", () => {
    const result = quote({
      buildingType: "WOOD",
      hasFryer: true,
      staffCount: 40,
      annualRevenue: 5_000_000,
    });
    expect(result.decision).toBe("REFER");
    expect(result.referReasons).toEqual([
      REFER_REASONS.fryerInWoodenBuilding,
      REFER_REASONS.staffOverLimit,
      REFER_REASONS.revenueOverLimit,
    ]);
    expect(result.factors.map((f) => f.label)).toEqual([
      FACTOR_LABELS.woodenBuilding,
      FACTOR_LABELS.fryer,
      FACTOR_LABELS.staffLarge,
      FACTOR_LABELS.revenueLarge,
    ]);
    // 1000 + 250 + 200 + 100 + 150
    expect(result.price).toBe(1_700);
  });

  it("stacks every non-referring factor and still auto-quotes", () => {
    const result = quote({
      buildingType: "WOOD",
      staffCount: 15,
      annualRevenue: 1_000_000,
    });
    expect(result.decision).toBe("AUTO_QUOTE");
    expect(result.price).toBe(1_500);
  });

  it("shouldRefer and getReferReasons agree with priceQuote", () => {
    const referred = { ...baseInput, staffCount: 16 };
    expect(shouldRefer(referred)).toBe(true);
    expect(getReferReasons(referred)).toEqual([REFER_REASONS.staffOverLimit]);
    expect(shouldRefer(baseInput)).toBe(false);
    expect(getReferReasons(baseInput)).toEqual([]);
  });
});

describe("config", () => {
  it("reads every number from the config so placeholders can change", () => {
    const config = {
      ...pricingConfig,
      basePrice: 2_000,
      staff: { loadingFrom: 3, referAbove: 5 },
    };
    expect(calculateFactors(baseInput, config)).toEqual([
      { label: FACTOR_LABELS.staffMedium, amount: 200 },
    ]);
    expect(priceQuote({ ...baseInput, staffCount: 6 }, config)).toMatchObject({
      decision: "REFER",
      price: 2_200,
    });
  });
});

describe("getPriceBreakdown (B2)", () => {
  it("lists the base and each factor, and the lines add up to the price", () => {
    const result = quote({ buildingType: "WOOD", hasFryer: true });
    const breakdown = getPriceBreakdown(result);
    expect(breakdown.lines).toEqual([
      { kind: "BASE", label: "Base price", amount: 1_000 },
      { kind: "FACTOR", label: FACTOR_LABELS.woodenBuilding, amount: 250 },
      { kind: "FACTOR", label: FACTOR_LABELS.fryer, amount: 200 },
    ]);
    const sum = breakdown.lines.reduce((t, line) => t + line.amount, 0);
    expect(sum).toBe(breakdown.total);
    expect(breakdown.total).toBe(1_450);
  });
});
