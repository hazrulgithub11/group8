import "server-only";
import { z } from "zod";

const logLevelSchema = z.enum(["debug", "info", "warn", "error"]);

export const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (val) =>
        val.startsWith("postgresql://") || val.startsWith("postgres://"),
      "DATABASE_URL must be a valid PostgreSQL connection string",
    ),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z
    .string()
    .url("BETTER_AUTH_URL must be a valid URL")
    .default("http://localhost:3000"),
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url("NEXT_PUBLIC_APP_URL must be a valid URL")
    .default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Group8"),
  LOG_LEVEL: logLevelSchema.optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema> & {
  LOG_LEVEL: z.infer<typeof logLevelSchema>;
};

export function parseServerEnv(
  rawEnv: Record<string, string | undefined>,
): ServerEnv {
  const parsed = serverEnvSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("\n");

    throw new Error(`Invalid server environment variables:\n${details}`);
  }

  const defaultLogLevel: z.infer<typeof logLevelSchema> =
    parsed.data.NODE_ENV === "production"
      ? "info"
      : parsed.data.NODE_ENV === "test"
        ? "warn"
        : "debug";

  return {
    ...parsed.data,
    LOG_LEVEL: parsed.data.LOG_LEVEL ?? defaultLogLevel,
  };
}

let cachedEnv: ServerEnv | null = null;

/**
 * Validates and returns server-only environment variables.
 * Cached after first successful parse so runtime overhead is negligible
 * while keeping static build steps safe when runtime secrets are injected later.
 */
export function getServerEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  cachedEnv = parseServerEnv(process.env);
  return cachedEnv;
}

/**
 * Resets cached environment variables (intended for tests).
 */
export function resetServerEnvCache(): void {
  cachedEnv = null;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function isDevelopment(): boolean {
  return process.env.NODE_ENV === "development";
}
