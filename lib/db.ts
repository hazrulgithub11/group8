import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { getServerEnv, isDevelopment } from "@/config/env";
import { PrismaClient } from "@/generated/prisma/client";

type GlobalPrismaState = {
  prismaClient?: PrismaClient;
  pgPool?: Pool;
};

const globalForPrisma = globalThis as unknown as GlobalPrismaState;

function createPrismaClient(): PrismaClient {
  const env = getServerEnv();

  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      connectionString: env.DATABASE_URL,
      max: env.DATABASE_POOL_MAX,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({
    adapter,
    log: isDevelopment() ? ["warn", "error"] : ["error"],
  });

  if (!globalForPrisma.pgPool) {
    globalForPrisma.pgPool = pool;
  }

  globalForPrisma.prismaClient = client;
  return client;
}

/**
 * Returns the singleton PrismaClient instance.
 * Initialized lazily on first access so static Next.js builds do not require
 * a live database connection or runtime secrets at compile time.
 */
export function getDb(): PrismaClient {
  return globalForPrisma.prismaClient ?? createPrismaClient();
}

/**
 * Convenience singleton proxy delegating every operation to `getDb()`.
 */
export const db: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getDb();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  latencyMs?: number;
}> {
  const startedAt = Date.now();
  try {
    await getDb().$queryRaw`SELECT 1`;
    return {
      connected: true,
      latencyMs: Date.now() - startedAt,
    };
  } catch {
    return { connected: false };
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (globalForPrisma.prismaClient) {
    await globalForPrisma.prismaClient.$disconnect();
    globalForPrisma.prismaClient = undefined;
  }
  if (globalForPrisma.pgPool) {
    await globalForPrisma.pgPool.end();
    globalForPrisma.pgPool = undefined;
  }
}
