import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/schemas/auth.schema";
import { paginationQuerySchema } from "@/schemas/common.schema";
import { updateProfileSchema } from "@/schemas/user.schema";

describe("Zod validation schemas", () => {
  it("normalizes login email", () => {
    const parsed = loginSchema.parse({
      email: "  Admin@Example.com  ",
      password: "Password1",
    });

    expect(parsed.email).toBe("admin@example.com");
  });

  it("enforces password complexity on registration", () => {
    const weak = registerSchema.safeParse({
      name: "Alex",
      email: "alex@example.com",
      password: "weakpassword",
    });
    expect(weak.success).toBe(false);

    const strong = registerSchema.safeParse({
      name: "Alex Rivera",
      email: "alex@example.com",
      password: "StrongPassword1",
    });
    expect(strong.success).toBe(true);
  });

  it("requires at least one field in updateProfileSchema", () => {
    expect(updateProfileSchema.safeParse({}).success).toBe(false);
    expect(updateProfileSchema.safeParse({ name: "Alex" }).success).toBe(true);
    expect(updateProfileSchema.safeParse({ image: null }).success).toBe(true);
  });

  it("coerces and bounds pagination query params", () => {
    const defaults = paginationQuerySchema.parse({});
    expect(defaults).toEqual({ page: 1, limit: 20 });

    const custom = paginationQuerySchema.parse({ page: "2", limit: "50" });
    expect(custom).toEqual({ page: 2, limit: 50 });

    expect(paginationQuerySchema.safeParse({ limit: "500" }).success).toBe(
      false,
    );
  });
});
