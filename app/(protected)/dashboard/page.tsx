import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { ProfileEditorDialog } from "@/features/auth/components/profile-editor-dialog";
import { requirePageAuth } from "@/features/auth/server";
import { isAdmin } from "@/lib/rbac";
import { userService } from "@/services/user.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await requirePageAuth(ROUTES.dashboard);
  const profile = await userService.getProfile(session.user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Authenticated server-rendered workspace protected by session and
            role guards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ProfileEditorDialog currentName={profile.name} />
          {isAdmin(profile.role) ? (
            <Button asChild size="sm" className="gap-2">
              <Link href={ROUTES.admin}>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Admin area
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
            <CardDescription>
              Loaded directly on the server via{" "}
              <code className="font-mono text-xs">userService.getProfile()</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium text-foreground">{profile.name}</span>
            </div>
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Email</span>
              <span className="font-mono text-xs text-foreground">
                {profile.email}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Role</span>
              <Badge variant="secondary">{profile.role}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session</CardTitle>
            <CardDescription>
              Verified against PostgreSQL on every server request.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Session ID</span>
              <span className="font-mono text-xs text-foreground">
                {session.session.id.slice(0, 12)}…
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Expires</span>
              <span className="font-mono text-xs text-foreground">
                {session.session.expiresAt.toISOString()}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
