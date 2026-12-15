import { describe, expect, it } from "vitest";

import { underwriterBriefSchema } from "@/schemas/underwriter-summary.schema";
import { priceQuote } from "@/services/pricing.service";
import {
  getRiskFlags,
  summarizeForUnderwriter,
} from "@/services/underwriter-summary.service";
import type { QuoteInput } from "@/types/quote";

const fryerInWood: QuoteInput = {
  buildingType: "WOOD",
  staffCount: 4,
  hasFryer: true,
  annualRevenue: 180_000,
};

function summarize(input: QuoteInput, texts: string[] = []) {
  return summarizeForUnderwriter({
    cafeName: "Timber Bean",
    input,
    priceResult: priceQuote(input),
    conversation: texts.map((text) => ({ role: "customer" as const, text })),
  });
}

describe("getRiskFlags", () => {
  it("flags a fryer in a wooden building as high risk", () => {
    expect(getRiskFlags(fryerInWood)).toEqual([
      expect.objectContaining({
        factor: "Fryer in a wooden building",
        severity: "HIGH",
      }),
    ]);
  });

  it("flags referral limits as medium and priced-in loadings as low, most severe first", () => {
    const flags = getRiskFlags({
      buildingType: "CONCRETE",
      staffCount: 22,
      hasFryer: true,
      annualRevenue: 600_000,
    });
    expect(flags.map((f) => [f.factor, f.severity])).toEqual([
      ["More than 15 staff", "MEDIUM"],
      ["Kitchen with a fryer", "LOW"],
      ["Higher revenue", "LOW"],
    ]);
  });

  it("uses the pricing limits at their edges", () => {
    const at = getRiskFlags({
      buildingType: "CONCRETE",
      staffCount: 15,
      hasFryer: false,
      annualRevenue: 1_000_000,
    });
    expect(at.every((f) => f.severity === "LOW")).toBe(true);
    expect(
      getRiskFlags({
        buildingType: "CONCRETE",
        staffCount: 5,
        hasFryer: false,
        annualRevenue: 250_000,
      }),
    ).toEqual([]);
  });
});

describe("summarizeForUnderwriter", () => {
  it("builds a valid brief from the answers and pricing result", () => {
    const brief = summarize(fryerInWood);
    expect(underwriterBriefSchema.parse(brief)).toEqual(brief);
    expect(brief.headline).toBe(
      "Timber Bean was referred for review: kitchen with a fryer in a wooden building.",
    );
    expect(brief.businessSummary).toContain("Wooden building, 4 staff");
    expect(brief.businessSummary).toContain("RM 1,450 a year");
    expect(brief.mitigations).toEqual([]);
    expect(brief.openQuestions).toContain(
      "Is there a fire suppression system over the fryer?",
    );
  });

  it("asks for more information on a high fire risk with no known safety measures", () => {
    expect(summarize(fryerInWood).suggestedAction).toBe("NEEDS_MORE_INFO");
  });

  it("picks up safety measures and requests from the customer's chat", () => {
    const brief = summarize(fryerInWood, [
      "We have an extinguisher by the fryer and a wet chemical system.",
      "Can you give us a discount?",
    ]);
    expect(brief.mitigations).toEqual([
      "Fire extinguisher on site",
      "Kitchen fire suppression system",
    ]);
    expect(brief.customerRequests).toEqual(["Asked for a lower price"]);
    expect(brief.openQuestions).not.toContain(
      "Is there a fire suppression system over the fryer?",
    );
    expect(brief.suggestedAction).toBe("COUNTER_OFFER");
  });

  it("ignores the assistant's own words", () => {
    const brief = summarizeForUnderwriter({
      input: fryerInWood,
      priceResult: priceQuote(fryerInWood),
      conversation: [
        { role: "assistant", text: "Do you have a fire extinguisher?" },
      ],
    });
    expect(brief.mitigations).toEqual([]);
    expect(brief.headline.startsWith("This café")).toBe(true);
  });

  it("suggests accepting when only one limit is exceeded", () => {
    expect(
      summarize({
        buildingType: "CONCRETE",
        staffCount: 22,
        hasFryer: false,
        annualRevenue: 180_000,
      }).suggestedAction,
    ).toBe("APPROVE");
  });

  it("suggests a counter-offer when two limits are exceeded", () => {
    expect(
      summarize({
        buildingType: "CONCRETE",
        staffCount: 22,
        hasFryer: false,
        annualRevenue: 1_500_000,
      }).suggestedAction,
    ).toBe("COUNTER_OFFER");
  });
});
