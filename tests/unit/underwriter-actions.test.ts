import { CredentialsError } from "@anthropic-ai/sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => {
  class MockSummaryUnavailableError extends Error {}
  return {
    generateCaseSummary: vi.fn(),
    saveDecision: vi.fn(),
    revalidatePath: vi.fn(),
    MockSummaryUnavailableError,
  };
});
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/features/underwriter/data", () => ({
  generateCaseSummary: mocks.generateCaseSummary,
  saveDecision: mocks.saveDecision,
}));
vi.mock("@/services/underwriter-summary.service", () => ({
  SummaryUnavailableError: mocks.MockSummaryUnavailableError,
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

  it("tells the underwriter when the API key is missing", async () => {
    mocks.generateCaseSummary.mockRejectedValue(new CredentialsError("no key"));
    expect(await summarizeCase("Q-1106")).toEqual({
      error: "AI summaries need ANTHROPIC_API_KEY in your .env file.",
    });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("passes on case and summary errors", async () => {
    mocks.generateCaseSummary.mockRejectedValueOnce(
      new DecisionError("This case could not be found."),
    );
    expect(await summarizeCase("Q-9")).toEqual({
      error: "This case could not be found.",
    });
    mocks.generateCaseSummary.mockRejectedValueOnce(
      new mocks.MockSummaryUnavailableError("Haiku declined."),
    );
    expect(await summarizeCase("Q-1106")).toEqual({ error: "Haiku declined." });
  });

  it("hides unexpected errors behind a retry message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.generateCaseSummary.mockRejectedValue(new Error("boom"));
    expect(await summarizeCase("Q-1106")).toEqual({
      error: "The summary could not be generated. Try again.",
    });
  });
});
