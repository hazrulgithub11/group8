import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ROUTES } from "@/config/routes";
import { getAuth } from "@/lib/auth";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { hasRole, normalizeRole } from "@/lib/rbac";
import type { AuthSession, UserRole } from "@/types/auth";

/**
 * Verifies the current session on the server against Better Auth + PostgreSQL.
 * Never trusts client-side state or cookie presence alone.
 */
export async function getServerSession(
  requestHeaders?: Headers,
): Promise<AuthSession | null> {
  const resolvedHeaders = requestHeaders ?? (await headers());
  const raw = await getAuth().api.getSession({
    headers: resolvedHeaders,
  });

  if (!raw?.session || !raw?.user) {
    return null;
  }

  return {
    session: {
      id: raw.session.id,
      userId: raw.session.userId,
      expiresAt: new Date(raw.session.expiresAt),
    },
    user: {
      id: raw.user.id,
      name: raw.user.name,
      email: raw.user.email,
      emailVerified: raw.user.emailVerified,
      image: raw.user.image ?? null,
      role: normalizeRole(raw.user.role),
    },
  };
}

/**
 * Enforces an authenticated session inside API Route Handlers and Server Actions.
 */
export async function requireApiAuth(
  requestHeaders?: Headers,
): Promise<AuthSession> {
  const session = await getServerSession(requestHeaders);
  if (!session) {
    throw new UnauthorizedError("Authentication is required");
  }
  return session;
}

/**
 * Enforces authentication and role-based access control inside API Route Handlers.
 */
export async function requireApiRole(
  allowedRoles: readonly UserRole[],
  requestHeaders?: Headers,
): Promise<AuthSession> {
  const session = await requireApiAuth(requestHeaders);
  if (!hasRole(session.user.role, allowedRoles)) {
    throw new ForbiddenError(
      "You do not have permission to access this resource",
    );
  }
  return session;
}

/**
 * Enforces authentication in Server Component pages/layouts by redirecting to login.
 */
export async function requirePageAuth(
  callbackPath?: string,
): Promise<AuthSession> {
  const session = await getServerSession();
  if (!session) {
    const target = callbackPath
      ? `${ROUTES.login}?callbackUrl=${encodeURIComponent(callbackPath)}`
      : ROUTES.login;
    redirect(target);
  }
  return session;
}

/**
 * Enforces role-based access control in Server Component pages/layouts.
 */
export async function requirePageRole(
  allowedRoles: readonly UserRole[],
  options?: { callbackPath?: string; fallbackPath?: string },
): Promise<AuthSession> {
  const session = await requirePageAuth(options?.callbackPath);
  if (!hasRole(session.user.role, allowedRoles)) {
    redirect(options?.fallbackPath ?? ROUTES.dashboard);
  }
  return session;
}
