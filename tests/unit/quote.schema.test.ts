import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { parseQuoteInput, quoteInputSchema } from "@/schemas/quote.schema";

const valid = {
  buildingType: "CONCRETE",
  staffCount: 3,
  hasFryer: true,
  annualRevenue: 200_000,
};

describe("quoteInputSchema", () => {
  it("accepts a valid questionnaire", () => {
    expect(parseQuoteInput(valid)).toEqual(valid);
  });

  it("accepts zero staff and zero revenue", () => {
    expect(
      quoteInputSchema.safeParse({ ...valid, staffCount: 0, annualRevenue: 0 })
        .success,
    ).toBe(true);
  });

  it.each([
    ["an unknown building type", { buildingType: "STEEL" }],
    ["a lowercase building type", { buildingType: "wood" }],
    ["negative staff", { staffCount: -1 }],
    ["fractional staff", { staffCount: 2.5 }],
    ["staff as a string", { staffCount: "3" }],
    ["negative revenue", { annualRevenue: -10 }],
    ["infinite revenue", { annualRevenue: Number.POSITIVE_INFINITY }],
    ["NaN revenue", { annualRevenue: Number.NaN }],
    ["a missing fryer answer", { hasFryer: undefined }],
    ["fryer as a string", { hasFryer: "yes" }],
  ])("rejects %s", (_name, override) => {
    const result = quoteInputSchema.safeParse({ ...valid, ...override });
    expect(result.success).toBe(false);
  });

  it("throws a ZodError with a readable message", () => {
    expect(() => parseQuoteInput({ ...valid, staffCount: -1 })).toThrow(
      ZodError,
    );
    const result = quoteInputSchema.safeParse({ ...valid, staffCount: -1 });
    expect(result.error?.issues[0]?.message).toBe(
      "Staff count cannot be negative",
    );
  });

  it("rejects a non-object", () => {
    expect(quoteInputSchema.safeParse(null).success).toBe(false);
  });
});
