import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  ConflictError,
  NotFoundError,
  toAppError,
  UnauthorizedError,
} from "@/lib/errors";

describe("error translation", () => {
  it("preserves AppError instances", () => {
    const original = new UnauthorizedError("Session expired");
    const mapped = toAppError(original);

    expect(mapped).toBe(original);
    expect(mapped.statusCode).toBe(401);
    expect(mapped.code).toBe("UNAUTHORIZED");
  });

  it("translates ZodError to 400 ValidationError with field details", () => {
    const schema = z.object({ email: z.string().email() });
    const result = schema.safeParse({ email: "not-an-email" });
    expect(result.success).toBe(false);

    if (!result.success) {
      const mapped = toAppError(result.error);
      expect(mapped.statusCode).toBe(400);
      expect(mapped.code).toBe("VALIDATION_ERROR");
      expect(mapped.details?.email?.length).toBeGreaterThan(0);
    }
  });

  it("translates Prisma P2002 to 409 ConflictError", () => {
    const mapped = toAppError({ code: "P2002" });
    expect(mapped).toBeInstanceOf(ConflictError);
    expect(mapped.statusCode).toBe(409);
  });

  it("translates Prisma P2025 to 404 NotFoundError", () => {
    const mapped = toAppError({ code: "P2025" });
    expect(mapped).toBeInstanceOf(NotFoundError);
    expect(mapped.statusCode).toBe(404);
  });

  it("sanitizes unknown errors to 500 without leaking internals", () => {
    const mapped = toAppError(new Error("secret db password exploded"));
    expect(mapped.statusCode).toBe(500);
    expect(mapped.code).toBe("INTERNAL_SERVER_ERROR");
    expect(mapped.message).not.toContain("secret");
  });
});
