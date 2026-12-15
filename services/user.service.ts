import "server-only";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import { isAdmin } from "@/lib/rbac";
import {
  userRepository,
  type UserRepository,
} from "@/repositories/user.repository";
import type { PaginationQuery } from "@/schemas/common.schema";
import type { UpdateProfileInput } from "@/schemas/user.schema";
import type { PaginatedResult } from "@/types/api";
import type { SafeUser, UserRole } from "@/types/auth";

export interface UserService {
  getProfile(userId: string): Promise<SafeUser>;
  updateProfile(userId: string, input: UpdateProfileInput): Promise<SafeUser>;
  listUsers(
    actorRole: UserRole,
    query: PaginationQuery,
  ): Promise<PaginatedResult<SafeUser>>;
}

export function createUserService(
  repo: UserRepository = userRepository,
): UserService {
  return {
    async getProfile(userId: string): Promise<SafeUser> {
      const user = await repo.findById(userId);
      if (!user) {
        throw new NotFoundError("User account not found");
      }
      return user;
    },

    async updateProfile(
      userId: string,
      input: UpdateProfileInput,
    ): Promise<SafeUser> {
      const existing = await repo.findById(userId);
      if (!existing) {
        throw new NotFoundError("User account not found");
      }

      return repo.updateProfile(userId, {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.image !== undefined ? { image: input.image } : {}),
      });
    },

    async listUsers(
      actorRole: UserRole,
      query: PaginationQuery,
    ): Promise<PaginatedResult<SafeUser>> {
      if (!isAdmin(actorRole)) {
        throw new ForbiddenError("Administrator access is required");
      }

      return repo.listPaginated({
        page: query.page,
        limit: query.limit,
      });
    },
  };
}

export const userService = createUserService();
