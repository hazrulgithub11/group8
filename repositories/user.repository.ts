import "server-only";
import { getDb } from "@/lib/db";
import type { PrismaClient } from "@/generated/prisma/client";
import type { PaginatedResult } from "@/types/api";
import type { SafeUser } from "@/types/auth";

export const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  emailVerified: true,
  image: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export interface UserRepository {
  findById(id: string): Promise<SafeUser | null>;
  findByEmail(email: string): Promise<SafeUser | null>;
  updateProfile(
    id: string,
    data: { name?: string; image?: string | null },
  ): Promise<SafeUser>;
  listPaginated(params: {
    page: number;
    limit: number;
  }): Promise<PaginatedResult<SafeUser>>;
}

export function createUserRepository(
  getClient: () => PrismaClient = getDb,
): UserRepository {
  return {
    async findById(id: string): Promise<SafeUser | null> {
      return getClient().user.findUnique({
        where: { id },
        select: SAFE_USER_SELECT,
      });
    },

    async findByEmail(email: string): Promise<SafeUser | null> {
      return getClient().user.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: SAFE_USER_SELECT,
      });
    },

    async updateProfile(
      id: string,
      data: { name?: string; image?: string | null },
    ): Promise<SafeUser> {
      return getClient().user.update({
        where: { id },
        data,
        select: SAFE_USER_SELECT,
      });
    },

    async listPaginated({
      page,
      limit,
    }: {
      page: number;
      limit: number;
    }): Promise<PaginatedResult<SafeUser>> {
      const prisma = getClient();
      const skip = (page - 1) * limit;

      const [items, total] = await Promise.all([
        prisma.user.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          select: SAFE_USER_SELECT,
        }),
        prisma.user.count(),
      ]);

      return {
        items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      };
    },
  };
}

export const userRepository = createUserRepository();
