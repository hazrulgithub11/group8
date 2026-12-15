import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const repo = vi.hoisted(() => ({
  findOrCreateCustomer: vi.fn(),
  createQuote: vi.fn(),
  listQuotesForCustomer: vi.fn(),
  findQuoteForCustomer: vi.fn(),
  recordPurchase: vi.fn(),
}));
vi.mock("@/repositories/quote.repository", () => repo);

import type { QuoteRecord } from "@/repositories/quote.repository";
import {
  buyCustomerQuote,
  createCustomerQuote,
  DEMO_CUSTOMER_EMAIL,
  getCustomerQuote,
  listCustomerQuotes,
  parseReference,
  QuoteNotBuyableError,
  QuoteNotFoundError,
  toSavedQuote,
} from "@/services/quote.server";

const decimal = (n: number) => ({
  toString: () => String(n),
  valueOf: () => n,
});

function row(
  overrides: Partial<Record<keyof QuoteRecord, unknown>> = {},
): QuoteRecord {
  return {
    id: "uuid-1",
    referenceNumber: 1100,
    cafeName: "Neighbourhood Café",
    customerId: "cust-1",
    buildingType: "CONCRETE",
    staffCount: 3,
    hasFryer: true,
    annualRevenue: decimal(200_000),
    pricingDecision: "AUTO_QUOTE",
    price: decimal(1_200),
    factors: [{ label: "Kitchen with a fryer", amount: 200 }],
    referReasons: [],
    status: "QUOTED",
    reviewRequestedAt: null,
    reviewerId: null,
    reviewDecision: null,
    reviewNote: null,
    counterOfferPrice: null,
    reviewedAt: null,
    createdAt: new Date("2026-12-15T02:00:00Z"),
    purchase: null,
    ...overrides,
  } as unknown as QuoteRecord;
}

beforeEach(() => {
  Object.values(repo).forEach((fn) => fn.mockReset());
  repo.findOrCreateCustomer.mockResolvedValue({ id: "cust-1" });
});

describe("parseReference", () => {
  it.each([
    ["Q-1100", 1100],
    ["q-1100", 1100],
    ["1100", 1100],
    ["Q-abc", null],
    ["10000000-0000-4000-8000-000000000001", null],
    ["", null],
  ])("%s -> %s", (id, expected) => {
    expect(parseReference(id)).toBe(expected);
  });
});

describe("toSavedQuote", () => {
  it("maps a row to the screen's quote shape", () => {
    expect(toSavedQuote(row())).toEqual({
      id: "Q-1100",
      cafeName: "Neighbourhood Café",
      createdAt: "15 Dec 2026",
      input: {
        buildingType: "CONCRETE",
        staffCount: 3,
        hasFryer: true,
        annualRevenue: 200_000,
      },
      status: "QUOTED",
      price: 1_200,
      factors: [{ label: "Kitchen with a fryer", amount: 200 }],
      referReasons: [],
    });
  });

  it("includes the counter-offer, note and purchase date when present", () => {
    const saved = toSavedQuote(
      row({
        status: "BOUGHT",
        counterOfferPrice: decimal(1_950),
        reviewNote: "Needs fire suppression",
        purchase: { purchasedAt: new Date("2026-12-16T01:00:00Z") },
      }),
    );
    expect(saved).toMatchObject({
      underwriterPrice: 1_950,
      underwriterNote: "Needs fire suppression",
      purchasedAt: "16 Dec 2026",
    });
  });
});

describe("createCustomerQuote", () => {
  it("saves an auto-quote as QUOTED for the demo customer", async () => {
    repo.createQuote.mockImplementation(async (data) => row(data));
    const quote = await createCustomerQuote({
      buildingType: "CONCRETE",
      staffCount: 3,
      hasFryer: true,
      annualRevenue: 200_000,
    });
    expect(repo.findOrCreateCustomer).toHaveBeenCalledWith(DEMO_CUSTOMER_EMAIL);
    const data = repo.createQuote.mock.calls[0]![0];
    expect(data).toMatchObject({
      customerId: "cust-1",
      pricingDecision: "AUTO_QUOTE",
      price: 1_200,
      status: "QUOTED",
      reviewRequestedAt: null,
    });
    expect(quote.status).toBe("QUOTED");
  });

  it("saves a referred case as REFERRED with a review request time", async () => {
    repo.createQuote.mockImplementation(async (data) => row(data));
    await createCustomerQuote({
      buildingType: "WOOD",
      staffCount: 3,
      hasFryer: true,
      annualRevenue: 200_000,
    });
    const data = repo.createQuote.mock.calls[0]![0];
    expect(data).toMatchObject({
      pricingDecision: "REFER",
      price: 1_450,
      status: "REFERRED",
    });
    expect(data.reviewRequestedAt).toBeInstanceOf(Date);
    expect(data.referReasons).toHaveLength(1);
  });
});

describe("list and get", () => {
  it("lists the customer's quotes", async () => {
    repo.listQuotesForCustomer.mockResolvedValue([
      row(),
      row({ referenceNumber: 1101 }),
    ]);
    const list = await listCustomerQuotes();
    expect(repo.listQuotesForCustomer).toHaveBeenCalledWith("cust-1");
    expect(list.map((q) => q.id)).toEqual(["Q-1100", "Q-1101"]);
  });

  it("gets a quote by reference, and returns null for unknown or malformed ids", async () => {
    repo.findQuoteForCustomer.mockResolvedValueOnce(row());
    expect((await getCustomerQuote("Q-1100"))?.id).toBe("Q-1100");
    expect(repo.findQuoteForCustomer).toHaveBeenCalledWith("cust-1", 1100);

    repo.findQuoteForCustomer.mockResolvedValueOnce(null);
    expect(await getCustomerQuote("Q-9999")).toBeNull();
    expect(await getCustomerQuote("not-a-ref")).toBeNull();
    expect(repo.findQuoteForCustomer).toHaveBeenCalledTimes(2);
  });
});

describe("buyCustomerQuote", () => {
  it.each([
    ["QUOTED", {}, 1_200],
    [
      "APPROVED",
      { pricingDecision: "REFER", reviewDecision: "APPROVED" },
      1_200,
    ],
    [
      "COUNTER_OFFERED",
      { pricingDecision: "REFER", counterOfferPrice: decimal(1_950) },
      1_950,
    ],
  ])("buys a %s quote at the payable price", async (status, extra, price) => {
    repo.findQuoteForCustomer.mockResolvedValue(row({ status, ...extra }));
    repo.recordPurchase.mockResolvedValue(row({ status: "BOUGHT", ...extra }));
    const bought = await buyCustomerQuote("Q-1100");
    expect(repo.recordPurchase).toHaveBeenCalledWith("uuid-1", status, price);
    expect(bought.status).toBe("BOUGHT");
  });

  it.each(["REFERRED", "DECLINED"])(
    "refuses to buy a %s quote",
    async (status) => {
      repo.findQuoteForCustomer.mockResolvedValue(row({ status }));
      await expect(buyCustomerQuote("Q-1100")).rejects.toBeInstanceOf(
        QuoteNotBuyableError,
      );
      expect(repo.recordPurchase).not.toHaveBeenCalled();
    },
  );

  it("returns a bought quote unchanged", async () => {
    repo.findQuoteForCustomer.mockResolvedValue(row({ status: "BOUGHT" }));
    expect((await buyCustomerQuote("Q-1100")).status).toBe("BOUGHT");
    expect(repo.recordPurchase).not.toHaveBeenCalled();
  });

  it("throws not found for unknown or malformed ids", async () => {
    repo.findQuoteForCustomer.mockResolvedValue(null);
    await expect(buyCustomerQuote("Q-9999")).rejects.toBeInstanceOf(
      QuoteNotFoundError,
    );
    await expect(buyCustomerQuote("nope")).rejects.toBeInstanceOf(
      QuoteNotFoundError,
    );
  });

  it("returns the bought quote when a concurrent buy won the race", async () => {
    repo.findQuoteForCustomer
      .mockResolvedValueOnce(row())
      .mockResolvedValueOnce(row({ status: "BOUGHT" }));
    repo.recordPurchase.mockResolvedValue(null);
    expect((await buyCustomerQuote("Q-1100")).status).toBe("BOUGHT");
  });
});
