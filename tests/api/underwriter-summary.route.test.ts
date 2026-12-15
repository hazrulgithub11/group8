import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => {
  class MockSummaryUnavailableError extends Error {}
  return { summarize: vi.fn(), MockSummaryUnavailableError };
});
vi.mock("@/services/underwriter-summary.service", () => ({
  summarizeForUnderwriter: mocks.summarize,
  SummaryUnavailableError: mocks.MockSummaryUnavailableError,
}));
const { summarize, MockSummaryUnavailableError } = mocks;

const { POST } = await import("@/app/api/underwriter-summary/route");

const referred = {
  cafeName: "Timber Bean",
  input: {
    buildingType: "WOOD",
    staffCount: 4,
    hasFryer: true,
    annualRevenue: 180_000,
  },
  conversation: [
    { role: "customer", text: "We have a fryer in a timber shophouse." },
  ],
};

function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/underwriter-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/underwriter-summary", () => {
  beforeEach(() => {
    summarize.mockClear();
  });

  it("returns the brief and the engine result for a referred case", async () => {
    summarize.mockResolvedValue({ headline: "Referred café" });
    const res = await post(referred);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.brief).toEqual({ headline: "Referred café" });
    expect(json.priceResult).toMatchObject({ decision: "REFER", price: 1_450 });
    expect(summarize).toHaveBeenCalledWith(
      expect.objectContaining({
        cafeName: "Timber Bean",
        conversation: referred.conversation,
      }),
    );
  });

  it("rejects a body that isn't JSON", async () => {
    expect((await post("not json")).status).toBe(400);
  });

  it("rejects invalid answers and an empty conversation", async () => {
    const res = await post({
      ...referred,
      input: { ...referred.input, staffCount: -1 },
      conversation: [],
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    const paths = json.details.map((d: { path: string }) => d.path);
    expect(paths).toEqual(
      expect.arrayContaining(["input.staffCount", "conversation"]),
    );
    expect(summarize).not.toHaveBeenCalled();
  });

  it("does not summarize a case that gets an instant quote", async () => {
    const res = await post({
      ...referred,
      input: { ...referred.input, buildingType: "CONCRETE" },
    });
    expect(res.status).toBe(409);
    expect(summarize).not.toHaveBeenCalled();
  });

  it("returns 502 when the summary is unavailable", async () => {
    summarize.mockImplementation(async () => {
      throw new MockSummaryUnavailableError("Claude declined");
    });
    const res = await post(referred);
    expect(res.status).toBe(502);
    expect((await res.json()).error).toBe("Claude declined");
  });

  it("returns 503 when no Anthropic credentials are set", async () => {
    const { CredentialsError } = await import("@anthropic-ai/sdk");
    summarize.mockImplementation(async () => {
      throw new CredentialsError("Could not resolve authentication method.");
    });
    const res = await post(referred);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/ANTHROPIC_API_KEY/);
  });
});
