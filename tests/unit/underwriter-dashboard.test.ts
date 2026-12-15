import { describe, expect, it } from "vitest";

import {
  countByReason,
  countByWait,
  filterCases,
  getWaitBand,
  NO_FILTERS,
  sortCases,
} from "@/features/underwriter/dashboard";
import type { QuoteCase } from "@/features/underwriter/types";
import { priceQuote, REFER_REASONS } from "@/services/pricing.service";
import type { QuoteInput } from "@/types/quote";

const now = Date.parse("2026-12-15T12:00:00.000Z");

function makeCase(
  id: string,
  hoursAgo: number,
  input: Partial<QuoteInput>,
): QuoteCase {
  const full: QuoteInput = {
    buildingType: "CONCRETE",
    staffCount: 3,
    hasFryer: false,
    annualRevenue: 100_000,
    ...input,
  };
  return {
    id,
    reference: id,
    clientId: id,
    agentNote: null,
    businessName: `Café ${id}`,
    input: full,
    result: priceQuote(full),
    status: "REFERRED",
    createdAt: new Date(now - hoursAgo * 3_600_000).toISOString(),
    finalPrice: null,
    underwriterNote: null,
    decidedAt: null,
    caseSummary: null,
    caseSummaryAt: null,
  };
}

const fire = makeCase("A", 2, { buildingType: "WOOD", hasFryer: true });
const staff = makeCase("B", 60, { staffCount: 20 });
const both = makeCase("C", 30, {
  buildingType: "WOOD",
  hasFryer: true,
  staffCount: 20,
});
const cases = [fire, staff, both];
const ids = (list: QuoteCase[]) => list.map((quote) => quote.id);

describe("underwriter dashboard", () => {
  it.each([
    [0, "under-6h"],
    [6, "6-24h"],
    [24, "1-2d"],
    [48, "over-2d"],
  ] as const)("puts a %i hour wait in %s", (hours, band) => {
    expect(getWaitBand(makeCase("X", hours, {}).createdAt, now)).toBe(band);
  });

  it("counts a case under every reason it was referred for", () => {
    const counts = Object.fromEntries(
      countByReason(cases).map(({ id, count }) => [id, count]),
    );
    expect(counts).toEqual({
      [REFER_REASONS.fryerInWoodenBuilding]: 2,
      [REFER_REASONS.staffOverLimit]: 2,
      [REFER_REASONS.revenueOverLimit]: 0,
    });
  });

  it("places every case in exactly one wait band", () => {
    const total = countByWait(cases, now).reduce((sum, b) => sum + b.count, 0);
    expect(total).toBe(cases.length);
  });

  it("combines filters", () => {
    const reason = REFER_REASONS.staffOverLimit;
    expect(ids(filterCases(cases, NO_FILTERS, now))).toEqual(["A", "B", "C"]);
    expect(ids(filterCases(cases, { ...NO_FILTERS, reason }, now))).toEqual([
      "B",
      "C",
    ]);
    expect(
      ids(filterCases(cases, { ...NO_FILTERS, reason, risk: "HIGH" }, now)),
    ).toEqual(["C"]);
    expect(
      ids(filterCases(cases, { ...NO_FILTERS, search: " café b " }, now)),
    ).toEqual(["B"]);
  });

  it("sorts by wait or risk without changing the original list", () => {
    expect(ids(sortCases(cases, "wait"))).toEqual(["B", "C", "A"]);
    expect(ids(sortCases(cases, "risk"))).toEqual(["C", "B", "A"]);
    expect(ids(cases)).toEqual(["A", "B", "C"]);
  });
});
