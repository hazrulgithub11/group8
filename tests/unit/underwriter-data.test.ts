import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const repo = vi.hoisted(() => ({
  findOrCreateCustomer: vi.fn(),
  findOrCreateUser: vi.fn(),
  listUnderwriterCases: vi.fn(),
  findQuoteByReference: vi.fn(),
  recordDecision: vi.fn(),
  saveAiSummary: vi.fn(),
}));
vi.mock("@/repositories/quote.repository", () => repo);

const summary = vi.hoisted(() => ({
  summarizeForUnderwriter: vi.fn(),
  SummaryUnavailableError: class extends Error {},
}));
vi.mock("@/services/underwriter-summary.service", () => summary);

import {
  APPROVAL_NOTE,
  DEMO_UNDERWRITER_EMAIL,
  generateCaseSummary,
  getCase,
  listCases,
  saveDecision,
  toQuoteCase,
} from "@/features/underwriter/data";
import type { QuoteRecord } from "@/repositories/quote.repository";
import { DecisionError } from "@/services/decision.service";

const decimal = (n: number) => ({
  valueOf: () => n,
  toString: () => String(n),
});
const requested = new Date("2026-12-14T02:00:00Z");
const brief = {
  headline: "Wooden café with a fryer",
  businessSummary: "Small café in a wooden building.",
  riskFlags: [
    { factor: "Fryer in wood", detail: "Fire risk", severity: "HIGH" },
  ],
  mitigations: [],
  customerRequests: [],
  openQuestions: ["Is there a suppression system?"],
  suggestedAction: "NEEDS_MORE_INFO",
  suggestedActionReason: "Ask about fire safety first.",
};

function row(overrides: Record<string, unknown> = {}): QuoteRecord {
  return {
    id: "uuid-1",
    referenceNumber: 1106,
    cafeName: "Kopi Corner",
    customerId: "cust-1",
    buildingType: "WOOD",
    staffCount: 4,
    hasFryer: true,
    annualRevenue: decimal(180_000),
    pricingDecision: "REFER",
    price: decimal(1_450),
    factors: [
      { label: "Wooden building", amount: 250 },
      { label: "Kitchen with a fryer", amount: 200 },
    ],
    referReasons: ["Kitchen with a fryer in a wooden building"],
    status: "REFERRED",
    reviewRequestedAt: requested,
    reviewerId: null,
    reviewDecision: null,
    reviewNote: null,
    counterOfferPrice: null,
    reviewedAt: null,
    createdAt: new Date("2026-12-14T01:59:00Z"),
    purchase: null,
    aiSummary: null,
    aiSummaryAt: null,
    ...overrides,
  } as unknown as QuoteRecord;
}

beforeEach(() => {
  Object.values(repo).forEach((fn) => fn.mockReset());
  summary.summarizeForUnderwriter.mockReset();
  repo.findOrCreateUser.mockResolvedValue({ id: "uw-1" });
  repo.recordDecision.mockImplementation(async (_id, data) =>
    row({ ...data, reviewDecision: data.status }),
  );
});

describe("toQuoteCase", () => {
  it("maps a waiting case", () => {
    expect(toQuoteCase(row())).toEqual({
      id: "Q-1106",
      businessName: "Kopi Corner",
      input: {
        buildingType: "WOOD",
        staffCount: 4,
        hasFryer: true,
        annualRevenue: 180_000,
      },
      result: {
        decision: "REFER",
        price: 1_450,
        factors: [
          { label: "Wooden building", amount: 250 },
          { label: "Kitchen with a fryer", amount: 200 },
        ],
        referReasons: ["Kitchen with a fryer in a wooden building"],
      },
      status: "REFERRED",
      createdAt: requested.toISOString(),
      finalPrice: null,
      underwriterNote: null,
      decidedAt: null,
      aiSummary: null,
      aiSummaryAt: null,
    });
  });

  it("maps a stored AI brief and drops one that no longer fits the schema", () => {
    const at = new Date("2026-12-15T04:00:00Z");
    expect(
      toQuoteCase(row({ aiSummary: brief, aiSummaryAt: at })),
    ).toMatchObject({ aiSummary: brief, aiSummaryAt: at.toISOString() });
    expect(
      toQuoteCase(row({ aiSummary: { headline: 1 }, aiSummaryAt: at }))
        .aiSummary,
    ).toBeNull();
  });

  it("uses the quoted price for approvals and hides the stored approval note", () => {
    const reviewedAt = new Date("2026-12-15T03:00:00Z");
    const mapped = toQuoteCase(
      row({
        status: "APPROVED",
        reviewDecision: "APPROVED",
        reviewNote: APPROVAL_NOTE,
        reviewedAt,
      }),
    );
    expect(mapped).toMatchObject({
      finalPrice: 1_450,
      underwriterNote: null,
      decidedAt: reviewedAt.toISOString(),
    });
  });

  it("uses the counter-offer price, and keeps the final price after purchase", () => {
    const base = {
      reviewDecision: "COUNTER_OFFERED",
      counterOfferPrice: decimal(1_950),
      reviewNote: "Fit a hood",
      reviewedAt: new Date(),
    };
    expect(
      toQuoteCase(row({ ...base, status: "COUNTER_OFFERED" })).finalPrice,
    ).toBe(1_950);
    expect(toQuoteCase(row({ ...base, status: "BOUGHT" })).finalPrice).toBe(
      1_950,
    );
  });
});

describe("listCases and getCase", () => {
  it("lists waiting and decided referred cases", async () => {
    repo.listUnderwriterCases.mockResolvedValue([
      row(),
      row({
        referenceNumber: 1111,
        status: "DECLINED",
        reviewDecision: "DECLINED",
        reviewNote: "Too big",
        reviewedAt: new Date(),
      }),
    ]);
    expect((await listCases()).map((c) => c.id)).toEqual(["Q-1106", "Q-1111"]);
  });

  it("gets a referred case by reference, never an auto-quoted one", async () => {
    repo.findQuoteByReference.mockResolvedValueOnce(row());
    expect((await getCase("Q-1106"))?.id).toBe("Q-1106");
    expect(repo.findQuoteByReference).toHaveBeenCalledWith(1106);

    repo.findQuoteByReference.mockResolvedValueOnce(
      row({ pricingDecision: "AUTO_QUOTE", status: "QUOTED" }),
    );
    expect(await getCase("Q-1104")).toBeNull();
    expect(await getCase("bad")).toBeNull();
  });
});

describe("saveDecision", () => {
  it("approves at the quoted price with the demo underwriter", async () => {
    repo.findQuoteByReference.mockResolvedValue(row());
    const saved = await saveDecision("Q-1106", { type: "APPROVE" });
    expect(repo.findOrCreateUser).toHaveBeenCalledWith(
      DEMO_UNDERWRITER_EMAIL,
      "ADMIN",
    );
    expect(repo.recordDecision).toHaveBeenCalledWith(
      "uuid-1",
      expect.objectContaining({
        status: "APPROVED",
        reviewerId: "uw-1",
        reviewNote: APPROVAL_NOTE,
        counterOfferPrice: null,
      }),
    );
    expect(saved).toMatchObject({
      status: "APPROVED",
      finalPrice: 1_450,
      underwriterNote: null,
    });
  });

  it("saves a counter-offer with its price and note", async () => {
    repo.findQuoteByReference.mockResolvedValue(row());
    const saved = await saveDecision("Q-1106", {
      type: "COUNTER_OFFER",
      price: 1_950,
      note: "Fit a hood",
    });
    expect(repo.recordDecision).toHaveBeenCalledWith(
      "uuid-1",
      expect.objectContaining({
        status: "COUNTER_OFFERED",
        counterOfferPrice: 1_950,
        reviewNote: "Fit a hood",
      }),
    );
    expect(saved).toMatchObject({
      status: "COUNTER_OFFERED",
      finalPrice: 1_950,
    });
  });

  it("saves a decline with its note", async () => {
    repo.findQuoteByReference.mockResolvedValue(row());
    await saveDecision("Q-1106", { type: "DECLINE", note: "Too risky" });
    expect(repo.recordDecision).toHaveBeenCalledWith(
      "uuid-1",
      expect.objectContaining({
        status: "DECLINED",
        counterOfferPrice: null,
        reviewNote: "Too risky",
      }),
    );
  });

  it("rejects unknown, auto-quoted and already decided cases", async () => {
    repo.findQuoteByReference.mockResolvedValueOnce(null);
    await expect(saveDecision("Q-9", { type: "APPROVE" })).rejects.toThrow(
      /could not be found/,
    );
    repo.findQuoteByReference.mockResolvedValueOnce(
      row({ pricingDecision: "AUTO_QUOTE" }),
    );
    await expect(
      saveDecision("Q-1104", { type: "APPROVE" }),
    ).rejects.toBeInstanceOf(DecisionError);
    repo.findQuoteByReference.mockResolvedValueOnce(
      row({ status: "APPROVED" }),
    );
    await expect(saveDecision("Q-1106", { type: "APPROVE" })).rejects.toThrow(
      /no longer waiting/,
    );
    expect(repo.recordDecision).not.toHaveBeenCalled();
  });

  it("reports a case another underwriter decided first", async () => {
    repo.findQuoteByReference.mockResolvedValue(row());
    repo.recordDecision.mockResolvedValue(null);
    await expect(saveDecision("Q-1106", { type: "APPROVE" })).rejects.toThrow(
      /no longer waiting/,
    );
  });
});

describe("generateCaseSummary", () => {
  it("asks Haiku about the case and saves the brief", async () => {
    repo.findQuoteByReference.mockResolvedValue(row());
    summary.summarizeForUnderwriter.mockResolvedValue(brief);
    repo.saveAiSummary.mockImplementation(async () =>
      row({ aiSummary: brief, aiSummaryAt: new Date() }),
    );
    const saved = await generateCaseSummary("Q-1106");
    expect(summary.summarizeForUnderwriter).toHaveBeenCalledWith(
      expect.objectContaining({
        cafeName: "Kopi Corner",
        conversation: [],
        priceResult: expect.objectContaining({ decision: "REFER" }),
      }),
    );
    expect(repo.saveAiSummary).toHaveBeenCalledWith("uuid-1", brief);
    expect(saved.aiSummary).toEqual(brief);
  });

  it("refuses unknown and auto-quoted cases without calling Haiku", async () => {
    repo.findQuoteByReference.mockResolvedValueOnce(null);
    await expect(generateCaseSummary("Q-9")).rejects.toBeInstanceOf(
      DecisionError,
    );
    repo.findQuoteByReference.mockResolvedValueOnce(
      row({ pricingDecision: "AUTO_QUOTE" }),
    );
    await expect(generateCaseSummary("Q-1104")).rejects.toThrow(
      /could not be found/,
    );
    await expect(generateCaseSummary("bad")).rejects.toThrow();
    expect(summary.summarizeForUnderwriter).not.toHaveBeenCalled();
  });
});
