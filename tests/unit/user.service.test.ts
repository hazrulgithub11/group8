import { describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { UserRepository } from "@/repositories/user.repository";
import { createUserService } from "@/services/user.service";
import type { SafeUser } from "@/types/auth";

const MOCK_USER: SafeUser = {
  id: "user_1",
  name: "Alex Rivera",
  email: "alex@example.com",
  emailVerified: true,
  image: null,
  role: "USER",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

function createFakeRepo(overrides: Partial<UserRepository> = {}): UserRepository {
  return {
    findById: vi.fn().mockResolvedValue(MOCK_USER),
    findByEmail: vi.fn().mockResolvedValue(MOCK_USER),
    updateProfile: vi.fn().mockResolvedValue({ ...MOCK_USER, name: "Updated" }),
    listPaginated: vi.fn().mockResolvedValue({
      items: [MOCK_USER],
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
    }),
    ...overrides,
  };
}

describe("userService", () => {
  it("returns user profile when found", async () => {
    const service = createUserService(createFakeRepo());
    const user = await service.getProfile("user_1");
    expect(user.email).toBe("alex@example.com");
  });

  it("throws NotFoundError when user does not exist", async () => {
    const repo = createFakeRepo({
      findById: vi.fn().mockResolvedValue(null),
    });
    const service = createUserService(repo);

    await expect(service.getProfile("missing")).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it("updates profile for existing user", async () => {
    const repo = createFakeRepo();
    const service = createUserService(repo);

    const updated = await service.updateProfile("user_1", { name: "Updated" });
    expect(updated.name).toBe("Updated");
    expect(repo.updateProfile).toHaveBeenCalledWith("user_1", {
      name: "Updated",
    });
  });

  it("blocks non-admin roles from listing users", async () => {
    const service = createUserService(createFakeRepo());

    await expect(
      service.listUsers("USER", { page: 1, limit: 20 }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("allows ADMIN role to list paginated users", async () => {
    const service = createUserService(createFakeRepo());
    const result = await service.listUsers("ADMIN", { page: 1, limit: 20 });

    expect(result.items).toHaveLength(1);
    expect(result.pagination.total).toBe(1);
  });
});
