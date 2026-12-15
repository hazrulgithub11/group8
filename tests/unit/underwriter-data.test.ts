import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  generateCaseSummary,
  saveDecision,
  toQuoteCase,
} from "@/features/underwriter/data";
import type { AgentCase } from "@/types/quote";

const mocks = vi.hoisted(() => ({
  currentAdmin: vi.fn(),
  listUnderwriterReferrals: vi.fn(),
  recordDecision: vi.fn(),
  listAgentIntake: vi.fn(),
  listAgents: vi.fn(),
  saveCaseSummary: vi.fn(),
  listCaseMessages: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/admin-session", () => ({ currentAdmin: mocks.currentAdmin }));
vi.mock("@/repositories/quote.repository", () => mocks);
vi.mock("@/repositories/case-message.repository", () => mocks);

const waiting: AgentCase = {
  id: "case-1",
  cafeName: "Corner Roast",
  client: { id: "client-1" },
  createdAt: "15 Dec 2026",
  reviewRequestedAt: "2026-12-15T10:00:00.000Z",
  forwardedAt: "2026-12-15T10:10:00.000Z",
  assignedAgentId: "agent-1",
  agentAssignedAt: "2026-12-15T10:05:00.000Z",
  agentNote: "Checked",
  input: {
    buildingType: "WOOD",
    staffCount: 3,
    hasFryer: true,
    annualRevenue: 200_000,
  },
  status: "REFERRED",
  price: 1450,
  factors: [],
  referReasons: ["Kitchen with a fryer in a wooden building"],
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.currentAdmin.mockResolvedValue({ id: "admin-1" });
  mocks.listUnderwriterReferrals.mockResolvedValue([waiting]);
  mocks.recordDecision.mockResolvedValue(waiting);
  mocks.saveCaseSummary.mockResolvedValue(true);
  mocks.listCaseMessages.mockResolvedValue([]);
});

describe("saveDecision", () => {
  it("records the decision for the signed-in underwriter, with a note on Accept", async () => {
    await saveDecision("case-1", { type: "APPROVE" });
    expect(mocks.recordDecision).toHaveBeenCalledWith("admin-1", "case-1", {
      action: "APPROVED",
      note: expect.stringMatching(/\S/),
    });
  });

  it("stops when signed out, or when someone else decided first", async () => {
    mocks.currentAdmin.mockResolvedValueOnce(null);
    await expect(saveDecision("case-1", { type: "APPROVE" })).rejects.toThrow(
      "session expired",
    );
    expect(mocks.recordDecision).not.toHaveBeenCalled();

    mocks.recordDecision.mockResolvedValueOnce("conflict");
    await expect(saveDecision("case-1", { type: "APPROVE" })).rejects.toThrow(
      "no longer waiting",
    );
  });
});

describe("case summary", () => {
  it("builds the brief from the case, the agent's note and messages, and saves it", async () => {
    mocks.listCaseMessages.mockResolvedValue([
      {
        id: "m1",
        from: "AGENT",
        text: "They have an extinguisher by the fryer.",
        sentAt: "",
      },
      { id: "m2", from: "UNDERWRITER", text: "Any sprinklers?", sentAt: "" },
    ]);
    await generateCaseSummary("case-1");
    const [id, brief] = mocks.saveCaseSummary.mock.calls[0]!;
    expect(id).toBe("case-1");
    expect(brief).toMatchObject({
      headline: expect.stringContaining("Corner Roast"),
      mitigations: ["Fire extinguisher on site"],
      suggestedAction: "COUNTER_OFFER",
    });
    expect(brief.riskFlags[0]).toMatchObject({ severity: "HIGH" });
  });

  it("refuses a case the underwriter can't see", async () => {
    await expect(generateCaseSummary("missing")).rejects.toThrow(
      "could not be found",
    );
    expect(mocks.saveCaseSummary).not.toHaveBeenCalled();
  });

  it("maps a saved brief and ignores one that no longer fits", () => {
    expect(toQuoteCase(waiting).caseSummary).toBeNull();
    expect(
      toQuoteCase({ ...waiting, caseSummary: { headline: 1 } }).caseSummary,
    ).toBeNull();
  });
});
