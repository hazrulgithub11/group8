import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({
  checkDatabaseHealth: vi.fn(),
}));

import { GET } from "@/app/api/health/route";
import { checkDatabaseHealth } from "@/lib/db";

const mockContext = { params: Promise.resolve({}) };

describe("GET /api/health", () => {
  it("returns 200 when database is connected", async () => {
    vi.mocked(checkDatabaseHealth).mockResolvedValueOnce({
      connected: true,
      latencyMs: 4,
    });

    const response = await GET(
      new Request("http://localhost:3000/api/health"),
      mockContext,
    );
    const body = (await response.json()) as {
      success: boolean;
      data: { status: string; database: { connected: boolean } };
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("ok");
    expect(body.data.database.connected).toBe(true);
  });

  it("returns 503 when database is unreachable", async () => {
    vi.mocked(checkDatabaseHealth).mockResolvedValueOnce({
      connected: false,
    });

    const response = await GET(
      new Request("http://localhost:3000/api/health"),
      mockContext,
    );
    const body = (await response.json()) as {
      success: boolean;
      data: { status: string };
    };

    expect(response.status).toBe(503);
    expect(body.success).toBe(false);
    expect(body.data.status).toBe("degraded");
  });
});
