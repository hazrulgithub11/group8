import { describe, expect, it } from "vitest";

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
  it("returns the rule-based brief and the engine result for a referred case", async () => {
    const res = await post(referred);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.priceResult).toMatchObject({ decision: "REFER", price: 1_450 });
    expect(json.brief.headline).toMatch(/^Timber Bean was referred/);
    expect(json.brief.riskFlags[0]).toMatchObject({ severity: "HIGH" });
  });

  it("works without a conversation", async () => {
    const res = await post({ input: referred.input });
    expect(res.status).toBe(200);
    expect((await res.json()).brief.mitigations).toEqual([]);
  });

  it("rejects a body that isn't JSON", async () => {
    expect((await post("not json")).status).toBe(400);
  });

  it("rejects invalid answers and empty messages", async () => {
    const res = await post({
      ...referred,
      input: { ...referred.input, staffCount: -1 },
      conversation: [{ role: "customer", text: " " }],
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    const paths = json.details.map((d: { path: string }) => d.path);
    expect(paths).toEqual(
      expect.arrayContaining(["input.staffCount", "conversation.0.text"]),
    );
  });

  it("does not summarize a case that gets an instant quote", async () => {
    const res = await post({
      ...referred,
      input: { ...referred.input, buildingType: "CONCRETE" },
    });
    expect(res.status).toBe(409);
  });
});
