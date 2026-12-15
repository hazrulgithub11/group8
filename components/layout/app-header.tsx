import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { appConfig } from "@/config/app";
import { ROUTES } from "@/config/routes";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { isAdmin } from "@/lib/rbac";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SessionUser } from "@/types/auth";

interface AppHeaderProps {
  user?: SessionUser | null;
}

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={user ? ROUTES.dashboard : ROUTES.home}
            className="text-sm font-semibold tracking-tight text-foreground"
          >
            {appConfig.name}
          </Link>

          {user ? (
            <nav
              aria-label="Primary"
              className="flex items-center gap-4 text-sm text-muted-foreground"
            >
              <Link
                href={ROUTES.dashboard}
                className="transition-colors hover:text-foreground"
              >
                Dashboard
              </Link>
              {isAdmin(user.role) ? (
                <Link
                  href={ROUTES.admin}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-sm text-muted-foreground">
                  {user.email}
                </span>
                <Badge variant="secondary">{user.role}</Badge>
              </div>
              <SignOutButton />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href={ROUTES.login}>Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href={ROUTES.register}>Create account</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
