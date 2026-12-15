import { describe, expect, it, vi } from "vitest";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import type { AuthSession, SafeUser } from "@/types/auth";

vi.mock("@/features/auth/server", () => ({
  requireApiAuth: vi.fn(),
  requireApiRole: vi.fn(),
}));

vi.mock("@/services/user.service", () => ({
  userService: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    listUsers: vi.fn(),
  },
}));

import { GET as getMe, PATCH as patchMe } from "@/app/api/users/me/route";
import { GET as listUsers } from "@/app/api/users/route";
import { requireApiAuth, requireApiRole } from "@/features/auth/server";
import { userService } from "@/services/user.service";

const mockContext = { params: Promise.resolve({}) };

const MOCK_SESSION: AuthSession = {
  session: {
    id: "sess_1",
    userId: "user_1",
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
  },
  user: {
    id: "user_1",
    name: "Alex Rivera",
    email: "alex@example.com",
    emailVerified: true,
    image: null,
    role: "USER",
  },
};

const MOCK_PROFILE: SafeUser = {
  ...MOCK_SESSION.user,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("Users API routes", () => {
  it("returns 401 on GET /api/users/me when unauthenticated", async () => {
    vi.mocked(requireApiAuth).mockRejectedValueOnce(new UnauthorizedError());

    const response = await getMe(
      new Request("http://localhost:3000/api/users/me"),
      mockContext,
    );
    const body = (await response.json()) as {
      success: boolean;
      error: { code: string };
    };

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  it("returns 200 on GET /api/users/me when authenticated", async () => {
    vi.mocked(requireApiAuth).mockResolvedValueOnce(MOCK_SESSION);
    vi.mocked(userService.getProfile).mockResolvedValueOnce(MOCK_PROFILE);

    const response = await getMe(
      new Request("http://localhost:3000/api/users/me"),
      mockContext,
    );
    const body = (await response.json()) as {
      success: boolean;
      data: { email: string };
    };

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.email).toBe("alex@example.com");
  });

  it("returns 400 on PATCH /api/users/me with invalid payload", async () => {
    vi.mocked(requireApiAuth).mockResolvedValueOnce(MOCK_SESSION);

    const response = await patchMe(
      new Request("http://localhost:3000/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "A" }),
      }),
      mockContext,
    );
    const body = (await response.json()) as {
      success: boolean;
      error: { code: string; details?: Record<string, string[]> };
    };

    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.details?.name).toBeDefined();
  });

  it("returns 200 on PATCH /api/users/me with valid payload", async () => {
    vi.mocked(requireApiAuth).mockResolvedValueOnce(MOCK_SESSION);
    vi.mocked(userService.updateProfile).mockResolvedValueOnce({
      ...MOCK_PROFILE,
      name: "Jordan Lee",
    });

    const response = await patchMe(
      new Request("http://localhost:3000/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Jordan Lee" }),
      }),
      mockContext,
    );
    const body = (await response.json()) as {
      success: boolean;
      data: { name: string };
    };

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.name).toBe("Jordan Lee");
  });

  it("returns 403 on GET /api/users for non-admin user", async () => {
    vi.mocked(requireApiRole).mockRejectedValueOnce(new ForbiddenError());

    const response = await listUsers(
      new Request("http://localhost:3000/api/users"),
      mockContext,
    );
    const body = (await response.json()) as {
      success: boolean;
      error: { code: string };
    };

    expect(response.status).toBe(403);
    expect(body.error.code).toBe("FORBIDDEN");
  });

  it("returns 200 with pagination meta on GET /api/users for ADMIN", async () => {
    const adminSession: AuthSession = {
      ...MOCK_SESSION,
      user: { ...MOCK_SESSION.user, role: "ADMIN" },
    };
    vi.mocked(requireApiRole).mockResolvedValueOnce(adminSession);
    vi.mocked(userService.listUsers).mockResolvedValueOnce({
      items: [MOCK_PROFILE],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });

    const response = await listUsers(
      new Request("http://localhost:3000/api/users?page=1&limit=10"),
      mockContext,
    );
    const body = (await response.json()) as {
      success: boolean;
      data: SafeUser[];
      meta: { pagination: { page: number; limit: number; total: number } };
    };

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toHaveLength(1);
    expect(body.meta.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });
  });
});
