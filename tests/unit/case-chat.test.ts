import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET, POST } from "@/app/api/case-chat/[id]/route";

const mocks = vi.hoisted(() => ({
  currentStaff: vi.fn(),
  findAssignedReferral: vi.fn(),
  findReferral: vi.fn(),
  insertCaseMessage: vi.fn(),
  listCaseMessages: vi.fn(),
}));
vi.mock("@/lib/admin-session", () => ({ currentStaff: mocks.currentStaff }));
vi.mock("@/repositories/quote.repository", () => mocks);
vi.mock("@/repositories/case-message.repository", () => mocks);

const id = "20000000-0000-4000-8000-000000001058";
const context = { params: Promise.resolve({ id }) };
const get = (as: string) => GET(new Request(`http://test/?as=${as}`), context);
const post = (as: string, text: string) =>
  POST(
    new Request(`http://test/?as=${as}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    }),
    context,
  );

beforeEach(() => {
  vi.resetAllMocks();
  mocks.currentStaff.mockResolvedValue({ id: "staff-1" });
  mocks.findReferral.mockResolvedValue({ forwardedAt: "2026-12-15" });
  mocks.findAssignedReferral.mockResolvedValue({ forwardedAt: "2026-12-15" });
  mocks.listCaseMessages.mockResolvedValue([]);
});

describe("case chat access", () => {
  it("needs a session for the role that is asking", async () => {
    mocks.currentStaff.mockImplementation(async (role) =>
      role === "ADMIN" ? { id: "admin" } : null,
    );
    expect((await get("UNDERWRITER")).status).toBe(200);
    expect((await get("AGENT")).status).toBe(403);
    expect((await get("CUSTOMER")).status).toBe(400);
  });

  it("only opens a case to its own agent, once it has been forwarded", async () => {
    mocks.findAssignedReferral.mockResolvedValueOnce(null);
    expect((await get("AGENT")).status).toBe(404);
    expect(mocks.findAssignedReferral).toHaveBeenCalledWith("staff-1", id);

    mocks.findAssignedReferral.mockResolvedValueOnce({
      forwardedAt: undefined,
    });
    expect((await get("AGENT")).status).toBe(404);
  });

  it("saves trimmed messages as the signed-in person and rejects empty ones", async () => {
    expect((await post("AGENT", "  Yes  ")).status).toBe(201);
    expect(mocks.insertCaseMessage).toHaveBeenCalledWith(id, "staff-1", "Yes");
    expect((await post("AGENT", "  ")).status).toBe(400);
    expect(mocks.insertCaseMessage).toHaveBeenCalledTimes(1);
  });
});
