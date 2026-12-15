import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_ROUTES,
  DEFAULT_LOGIN_REDIRECT,
  PROTECTED_ROUTE_PREFIXES,
  ROUTES,
} from "@/config/routes";

/**
 * Next.js 16 request proxy boundary.
 *
 * Performs an optimistic, zero-DB cookie check strictly for fast UX redirects.
 * Real session verification and RBAC enforcement MUST still run server-side
 * inside protected layouts, Server Components, and API Route Handlers via
 * `features/auth/server.ts`.
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(getSessionCookie(request));

  const isAuthPage = AUTH_ROUTES.includes(pathname);
  const isProtectedPage = PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (hasSessionCookie && isAuthPage) {
    return NextResponse.redirect(new URL(DEFAULT_LOGIN_REDIRECT, request.url));
  }

  if (!hasSessionCookie && isProtectedPage) {
    const loginUrl = new URL(ROUTES.login, request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/register"],
};
