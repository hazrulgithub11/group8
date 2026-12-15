import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const svc = vi.hoisted(() => {
  class MockNotFound extends Error {}
  class MockNotBuyable extends Error {}
  return {
    createCustomerQuote: vi.fn(),
    listCustomerQuotes: vi.fn(),
    getCustomerQuote: vi.fn(),
    buyCustomerQuote: vi.fn(),
    QuoteNotFoundError: MockNotFound,
    QuoteNotBuyableError: MockNotBuyable,
  };
});
vi.mock("@/services/quote.server", () => svc);

const quotesRoute = await import("@/app/api/quotes/route");
const quoteRoute = await import("@/app/api/quotes/[id]/route");
const buyRoute = await import("@/app/api/quotes/[id]/buy/route");

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const req = (body?: unknown) =>
  new Request("http://localhost/api/quotes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body:
      body === undefined
        ? undefined
        : typeof body === "string"
          ? body
          : JSON.stringify(body),
  });
const answers = {
  buildingType: "CONCRETE",
  staffCount: 3,
  hasFryer: true,
  annualRevenue: 200_000,
};

beforeEach(() => {
  Object.values(svc).forEach((v) => {
    if (typeof v === "function" && "mockReset" in v) v.mockReset();
  });
});

describe("POST /api/quotes", () => {
  it("creates a quote from valid answers", async () => {
    svc.createCustomerQuote.mockResolvedValue({
      id: "Q-1100",
      status: "QUOTED",
    });
    const res = await quotesRoute.POST(req(answers));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({
      quote: { id: "Q-1100", status: "QUOTED" },
    });
    expect(svc.createCustomerQuote).toHaveBeenCalledWith(answers);
  });

  it("rejects bad JSON and invalid answers without saving", async () => {
    expect((await quotesRoute.POST(req("{"))).status).toBe(400);
    const res = await quotesRoute.POST(
      req({ ...answers, buildingType: "STEEL", staffCount: -1 }),
    );
    expect(res.status).toBe(400);
    const paths = (await res.json()).details.map(
      (d: { path: string }) => d.path,
    );
    expect(paths).toEqual(
      expect.arrayContaining(["buildingType", "staffCount"]),
    );
    expect(svc.createCustomerQuote).not.toHaveBeenCalled();
  });
});

describe("GET /api/quotes", () => {
  it("lists quotes", async () => {
    svc.listCustomerQuotes.mockResolvedValue([{ id: "Q-1100" }]);
    const res = await quotesRoute.GET();
    expect(await res.json()).toEqual({ quotes: [{ id: "Q-1100" }] });
  });
});

describe("GET /api/quotes/[id]", () => {
  it("returns the quote or 404", async () => {
    svc.getCustomerQuote.mockResolvedValueOnce({ id: "Q-1100" });
    expect((await quoteRoute.GET(req(), ctx("Q-1100"))).status).toBe(200);
    svc.getCustomerQuote.mockResolvedValueOnce(null);
    expect((await quoteRoute.GET(req(), ctx("Q-9999"))).status).toBe(404);
  });
});

describe("POST /api/quotes/[id]/buy", () => {
  it("buys the quote", async () => {
    svc.buyCustomerQuote.mockResolvedValue({ id: "Q-1100", status: "BOUGHT" });
    const res = await buyRoute.POST(req(), ctx("Q-1100"));
    expect(res.status).toBe(200);
    expect(svc.buyCustomerQuote).toHaveBeenCalledWith("Q-1100");
  });

  it("maps not found to 404 and not buyable to 409", async () => {
    svc.buyCustomerQuote.mockImplementationOnce(async () => {
      throw new svc.QuoteNotFoundError("missing");
    });
    expect((await buyRoute.POST(req(), ctx("Q-9999"))).status).toBe(404);
    svc.buyCustomerQuote.mockImplementationOnce(async () => {
      throw new svc.QuoteNotBuyableError("still with an underwriter");
    });
    const res = await buyRoute.POST(req(), ctx("Q-1100"));
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe("still with an underwriter");
  });
});
