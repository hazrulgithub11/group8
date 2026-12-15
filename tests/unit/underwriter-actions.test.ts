import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  generateCaseSummary: vi.fn(),
  saveDecision: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/admin-session", () => ({ currentAdmin: vi.fn() }));
vi.mock("@/repositories/quote.repository", () => ({ assignReferral: vi.fn() }));
vi.mock("@/features/underwriter/data", () => ({
  generateCaseSummary: mocks.generateCaseSummary,
  saveDecision: mocks.saveDecision,
}));

const { summarizeCase } = await import("@/features/underwriter/actions");
const { DecisionError } = await import("@/services/decision.service");

beforeEach(() => {
  mocks.generateCaseSummary.mockReset();
  mocks.revalidatePath.mockClear();
});

describe("summarizeCase", () => {
  it("saves the brief and refreshes the underwriter pages", async () => {
    mocks.generateCaseSummary.mockResolvedValue({ id: "Q-1106" });
    expect(await summarizeCase("Q-1106")).toEqual({ error: null });
    expect(mocks.generateCaseSummary).toHaveBeenCalledWith("Q-1106");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/underwriter", "layout");
  });

  it("passes on case errors without refreshing", async () => {
    mocks.generateCaseSummary.mockRejectedValue(
      new DecisionError("This case could not be found."),
    );
    expect(await summarizeCase("Q-9")).toEqual({
      error: "This case could not be found.",
    });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("hides unexpected errors behind a retry message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.generateCaseSummary.mockRejectedValue(new Error("boom"));
    expect(await summarizeCase("Q-1106")).toEqual({
      error: "The summary could not be built. Try again.",
    });
  });
});
