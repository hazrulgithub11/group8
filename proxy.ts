import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { PROTECTED_ROUTE_PREFIXES, ROUTES } from "@/config/routes";

/**
 * Next.js 16 request proxy boundary.
 *
 * Performs an optimistic, zero-DB cookie check strictly to redirect
 * clearly unauthenticated requests away from protected pages.
 *
 * We intentionally avoid redirecting away from `/login` or `/register`
 * based on cookie presence alone, because a stale or revoked cookie
 * would otherwise cause a redirect loop with server-side session checks.
 *
 * Real cryptographic/database session verification and RBAC enforcement
 * ALWAYS run server-side via `features/auth/server.ts`.
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(getSessionCookie(request));

  const isProtectedPage = PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!hasSessionCookie && isProtectedPage) {
    const loginUrl = new URL(ROUTES.login, request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
