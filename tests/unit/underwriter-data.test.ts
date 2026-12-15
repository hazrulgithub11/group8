import { beforeEach, describe, expect, it, vi } from "vitest";

import { saveDecision } from "@/features/underwriter/data";
import type { AgentCase } from "@/types/quote";

const mocks = vi.hoisted(() => ({
  currentAdmin: vi.fn(),
  listUnderwriterReferrals: vi.fn(),
  recordDecision: vi.fn(),
  listAgentIntake: vi.fn(),
  listAgents: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/admin-session", () => ({ currentAdmin: mocks.currentAdmin }));
vi.mock("@/repositories/quote.repository", () => mocks);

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
