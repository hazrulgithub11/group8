import { pricingConfig, type PricingConfig } from "@/config/pricing";
import type { PriceFactor, PriceResult, QuoteInput } from "@/types/quote";

/** Labels shown to customers and underwriters (also used by the B2 breakdown). */
export const FACTOR_LABELS = {
  woodenBuilding: "Wooden building",
  fryer: "Kitchen with a fryer",
  staffMedium: "Staff 6 to 15",
  staffLarge: "Staff over 15",
  revenueMedium: "Revenue RM 250,001 to 1,000,000",
  revenueLarge: "Revenue over RM 1,000,000",
} as const;

export const REFER_REASONS = {
  fryerInWoodenBuilding: "Kitchen with a fryer in a wooden building",
  staffOverLimit: "More than 15 staff",
  revenueOverLimit: "Yearly revenue over RM 1,000,000",
} as const;

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * P1: base price plus or minus risk factors.
 * Returns every factor that applies, each as an RM amount on the base price.
 */
export function calculateFactors(
  input: QuoteInput,
  config: PricingConfig = pricingConfig,
): PriceFactor[] {
  const { basePrice, loadings, staff, revenue } = config;
  const factors: PriceFactor[] = [];
  const add = (label: string, rate: number) =>
    factors.push({ label, amount: roundMoney(basePrice * rate) });

  if (input.buildingType === "WOOD") {
    add(FACTOR_LABELS.woodenBuilding, loadings.woodenBuilding);
  }

  if (input.hasFryer) {
    add(FACTOR_LABELS.fryer, loadings.fryer);
  }

  if (input.staffCount > staff.referAbove) {
    add(FACTOR_LABELS.staffLarge, loadings.staff);
  } else if (input.staffCount >= staff.loadingFrom) {
    add(FACTOR_LABELS.staffMedium, loadings.staff);
  }

  if (input.annualRevenue > revenue.referAbove) {
    add(FACTOR_LABELS.revenueLarge, loadings.revenue);
  } else if (input.annualRevenue > revenue.loadingAbove) {
    add(FACTOR_LABELS.revenueMedium, loadings.revenue);
  }

  return factors;
}

/** P3: reasons the case must go to an underwriter. Empty means auto-quote. */
export function getReferReasons(
  input: QuoteInput,
  config: PricingConfig = pricingConfig,
): string[] {
  const reasons: string[] = [];

  if (input.buildingType === "WOOD" && input.hasFryer) {
    reasons.push(REFER_REASONS.fryerInWoodenBuilding);
  }
  if (input.staffCount > config.staff.referAbove) {
    reasons.push(REFER_REASONS.staffOverLimit);
  }
  if (input.annualRevenue > config.revenue.referAbove) {
    reasons.push(REFER_REASONS.revenueOverLimit);
  }

  return reasons;
}

/** P3: should this case be referred to an underwriter? */
export function shouldRefer(
  input: QuoteInput,
  config: PricingConfig = pricingConfig,
): boolean {
  return getReferReasons(input, config).length > 0;
}

/**
 * Prices a questionnaire. The input must already be validated
 * (use parseQuoteInput from schemas/quote.schema.ts at the boundary).
 * When referred, the price is indicative only.
 */
export function priceQuote(
  input: QuoteInput,
  config: PricingConfig = pricingConfig,
): PriceResult {
  const factors = calculateFactors(input, config);
  const referReasons = getReferReasons(input, config);
  const price = roundMoney(
    factors.reduce((total, factor) => total + factor.amount, config.basePrice),
  );

  return {
    decision: referReasons.length > 0 ? "REFER" : "AUTO_QUOTE",
    price,
    factors,
    referReasons,
  };
}

export type PriceBreakdownLine = PriceFactor & { kind: "BASE" | "FACTOR" };

/**
 * B2 "Why this price?": base price followed by each factor's effect,
 * ending with the total. Lines add up to result.price.
 */
export function getPriceBreakdown(
  result: PriceResult,
  config: PricingConfig = pricingConfig,
): { lines: PriceBreakdownLine[]; total: number } {
  return {
    lines: [
      { kind: "BASE", label: "Base price", amount: config.basePrice },
      ...result.factors.map((factor) => ({
        kind: "FACTOR" as const,
        ...factor,
      })),
    ],
    total: result.price,
  };
}
