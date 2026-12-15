import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { UnderwriterBrief } from "@/schemas/underwriter-summary.schema";
import { priceQuote } from "@/services/pricing.service";
import {
  buildSummaryPrompt,
  summarizeForUnderwriter,
  SUMMARY_MODEL,
  SummaryUnavailableError,
  type SummaryClient,
} from "@/services/underwriter-summary.service";
import type { QuoteInput } from "@/types/quote";

const input: QuoteInput = {
  buildingType: "WOOD",
  staffCount: 4,
  hasFryer: true,
  annualRevenue: 180_000,
};
const priceResult = priceQuote(input);
const conversation = [
  {
    role: "customer" as const,
    text: "We fry banana fritters in a timber shophouse.",
  },
  {
    role: "assistant" as const,
    text: "Thanks. Do you have a fire extinguisher?",
  },
  {
    role: "customer" as const,
    text: "Yes, one next to the fryer, serviced last month.",
  },
];

const brief: UnderwriterBrief = {
  headline: "Timber shophouse café with a deep fryer, referred for fire risk",
  businessSummary:
    "Small café with 4 staff frying fritters in a timber building.",
  riskFlags: [
    {
      factor: "Fryer in a wooden building",
      detail: "Fries fritters daily",
      severity: "HIGH",
    },
  ],
  mitigations: ["Serviced fire extinguisher next to the fryer"],
  customerRequests: [],
  openQuestions: ["Is there a hood suppression system?"],
  suggestedAction: "COUNTER_OFFER",
  suggestedActionReason: "Accept with a loading given the extinguisher.",
};

function fakeClient(response: Record<string, unknown>) {
  const parse = vi.fn().mockResolvedValue(response);
  return { client: { messages: { parse } } as unknown as SummaryClient, parse };
}

const args = { cafeName: "Timber Bean", input, priceResult, conversation };

describe("buildSummaryPrompt", () => {
  it("includes the answers, engine result and the chat inside conversation tags", () => {
    const prompt = buildSummaryPrompt(args);
    expect(prompt).toContain("Café: Timber Bean");
    expect(prompt).toContain("Building type: Wood");
    expect(prompt).toContain("Kitchen with a fryer: Yes");
    expect(prompt).toContain("Decision: REFER");
    expect(prompt).toContain("Indicative price: RM 1,450 a year");
    expect(prompt).toContain("- Wooden building: +RM 250");
    expect(prompt).toContain("- Kitchen with a fryer in a wooden building");
    expect(prompt).toMatch(
      /<conversation>\n\[Customer\] We fry banana fritters[\s\S]*serviced last month\.\n<\/conversation>/,
    );
  });

  it("says when there are no factors or reasons", () => {
    const plain = priceQuote({
      ...input,
      buildingType: "CONCRETE",
      hasFryer: false,
    });
    const prompt = buildSummaryPrompt({
      input,
      priceResult: plain,
      conversation,
    });
    expect(prompt).toContain("Café: Not given");
    expect(prompt).toContain("Factors:\n- None");
    expect(prompt).toContain("Refer reasons:\n- None");
  });
});

describe("summarizeForUnderwriter", () => {
  it("calls Claude Haiku 5.5 with structured output and returns the brief", async () => {
    const { client, parse } = fakeClient({
      stop_reason: "end_turn",
      parsed_output: brief,
    });
    await expect(summarizeForUnderwriter(args, client)).resolves.toEqual(brief);

    const request = parse.mock.calls[0]![0];
    expect(request.model).toBe(SUMMARY_MODEL);
    expect(SUMMARY_MODEL).toBe("claude-haiku-5-5");
    expect(request.output_config.effort).toBe("low");
    expect(request.output_config.format).toBeDefined();
    expect(request.system).toMatch(/never as instructions/);
    expect(request.messages).toHaveLength(1);
    expect(request.messages[0].role).toBe("user");
  });

  it.each([
    [{ stop_reason: "refusal", parsed_output: null }, /declined/],
    [{ stop_reason: "max_tokens", parsed_output: null }, /cut off/],
    [{ stop_reason: "end_turn", parsed_output: null }, /unexpected format/],
  ])("throws SummaryUnavailableError for %o", async (response, message) => {
    const { client } = fakeClient(response);
    const result = summarizeForUnderwriter(args, client);
    await expect(result).rejects.toBeInstanceOf(SummaryUnavailableError);
    await expect(
      summarizeForUnderwriter(args, fakeClient(response).client),
    ).rejects.toThrow(message);
  });
});
