import { describe, expect, it } from "vitest";

import { groupByClient, searchClients } from "@/features/underwriter/clients";
import type { QuoteCase } from "@/features/underwriter/types";
import { priceQuote } from "@/services/pricing.service";

const input = {
  buildingType: "WOOD",
  staffCount: 4,
  hasFryer: true,
  annualRevenue: 100_000,
} as const;

const makeCase = (
  id: string,
  clientId: string,
  businessName: string,
  createdAt: string,
): QuoteCase => ({
  id,
  reference: id,
  clientId,
  agentNote: null,
  businessName,
  input,
  result: priceQuote(input),
  status: "REFERRED",
  createdAt,
  finalPrice: null,
  underwriterNote: null,
  decidedAt: null,
  caseSummary: null,
  caseSummaryAt: null,
});

const clients = groupByClient([
  makeCase("Q-1", "c1", "Zest", "2026-12-01T00:00:00.000Z"),
  makeCase("Q-2", "c2", "Amber", "2026-12-02T00:00:00.000Z"),
  makeCase("Q-3", "c1", "Zest", "2026-12-03T00:00:00.000Z"),
  makeCase("Q-4", "c3", "Amber", "2026-12-04T00:00:00.000Z"),
]);

describe("groupByClient", () => {
  it("puts a client's cases together, newest first", () => {
    const zest = clients.find(({ id }) => id === "c1");
    expect(zest?.cases.map(({ id }) => id)).toEqual(["Q-3", "Q-1"]);
  });

  it("orders by name and keeps clients with the same name apart", () => {
    expect(clients.map(({ name }) => name)).toEqual(["Amber", "Amber", "Zest"]);
  });
});

describe("searchClients", () => {
  it("finds clients by name or by any case number", () => {
    expect(searchClients(clients, " zest ").map(({ id }) => id)).toEqual([
      "c1",
    ]);
    expect(searchClients(clients, "q-1").map(({ id }) => id)).toEqual(["c1"]);
    expect(searchClients(clients, "")).toHaveLength(3);
  });
});
