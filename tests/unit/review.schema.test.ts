import { describe, expect, it } from "vitest";
import { reviewDecisionSchema } from "@/schemas/review.schema";

describe("underwriter decisions", () => {
  it.each(["APPROVED", "DECLINED"])("accepts %s with a trimmed note", (action) => {
    expect(reviewDecisionSchema.parse({ action, note: "  Customer note  " }))
      .toEqual({ action, note: "Customer note" });
  });

  it.each([undefined, 0, -1, 10.123, "1200"])("rejects invalid counter price %s", (price) => {
    expect(reviewDecisionSchema.safeParse({ action: "COUNTER_OFFERED", note: "New price", price }).success)
      .toBe(false);
  });

  it("accepts a counter-offer in RM and sen", () => {
    expect(reviewDecisionSchema.safeParse({ action: "COUNTER_OFFERED", note: "New price", price: 1200.75 }).success)
      .toBe(true);
  });

  it("rejects a blank note or an approval with a new price", () => {
    expect(reviewDecisionSchema.safeParse({ action: "DECLINED", note: " " }).success).toBe(false);
    expect(reviewDecisionSchema.safeParse({ action: "APPROVED", note: "Approved", price: 1300 }).success).toBe(false);
  });
});
