import { describe, expect, it } from "vitest";
import { hasRole, isAdmin, isValidRole, normalizeRole } from "@/lib/rbac";

describe("RBAC utilities", () => {
  it("validates known roles", () => {
    expect(isValidRole("USER")).toBe(true);
    expect(isValidRole("ADMIN")).toBe(true);
    expect(isValidRole("SUPERADMIN")).toBe(false);
    expect(isValidRole(null)).toBe(false);
  });

  it("normalizes unknown values to USER", () => {
    expect(normalizeRole("ADMIN")).toBe("ADMIN");
    expect(normalizeRole("USER")).toBe("USER");
    expect(normalizeRole("invalid")).toBe("USER");
    expect(normalizeRole(undefined)).toBe("USER");
  });

  it("checks allowed roles accurately", () => {
    expect(hasRole("ADMIN", ["ADMIN"])).toBe(true);
    expect(hasRole("USER", ["ADMIN"])).toBe(false);
    expect(hasRole("USER", ["USER", "ADMIN"])).toBe(true);
    expect(hasRole(null, ["USER"])).toBe(false);
  });

  it("identifies admin role", () => {
    expect(isAdmin("ADMIN")).toBe(true);
    expect(isAdmin("USER")).toBe(false);
    expect(isAdmin(undefined)).toBe(false);
  });
});
