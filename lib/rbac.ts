import { USER_ROLES, type UserRole } from "@/types/auth";

export function isValidRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}

export function normalizeRole(value: unknown): UserRole {
  if (isValidRole(value)) {
    return value;
  }
  return "USER";
}

export function hasRole(
  userRole: UserRole | string | null | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  if (!isValidRole(userRole)) {
    return false;
  }
  return allowedRoles.includes(userRole);
}

export function isAdmin(
  userRole: UserRole | string | null | undefined,
): boolean {
  return hasRole(userRole, ["ADMIN"]);
}
