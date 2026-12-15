import { describe, expect, it } from "vitest";
import { parseServerEnv } from "@/config/env";

const VALID_ENV = {
  NODE_ENV: "development",
  DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/group8_dev",
  BETTER_AUTH_SECRET: "a-very-secure-secret-key-with-at-least-32-chars",
  BETTER_AUTH_URL: "http://localhost:3000",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  NEXT_PUBLIC_APP_NAME: "Group8",
};

describe("parseServerEnv", () => {
  it("parses valid server environment variables with defaults", () => {
    const env = parseServerEnv(VALID_ENV);

    expect(env.NODE_ENV).toBe("development");
    expect(env.DATABASE_POOL_MAX).toBe(10);
    expect(env.LOG_LEVEL).toBe("debug");
  });

  it("defaults LOG_LEVEL to info in production", () => {
    const env = parseServerEnv({
      ...VALID_ENV,
      NODE_ENV: "production",
    });

    expect(env.LOG_LEVEL).toBe("info");
  });

  it("rejects non-postgres DATABASE_URL", () => {
    expect(() =>
      parseServerEnv({
        ...VALID_ENV,
        DATABASE_URL: "mysql://user:pass@localhost:3306/db",
      }),
    ).toThrow(/DATABASE_URL/);
  });

  it("rejects BETTER_AUTH_SECRET shorter than 32 characters", () => {
    expect(() =>
      parseServerEnv({
        ...VALID_ENV,
        BETTER_AUTH_SECRET: "too-short",
      }),
    ).toThrow(/BETTER_AUTH_SECRET/);
  });
});
