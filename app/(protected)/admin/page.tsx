import type { Metadata } from "next";
import { ROUTES } from "@/config/routes";
import { requirePageRole } from "@/features/auth/server";
import { userService } from "@/services/user.service";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Admin",
};

export default async function AdminPage() {
  const session = await requirePageRole(["ADMIN"], {
    callbackPath: ROUTES.admin,
    fallbackPath: ROUTES.dashboard,
  });

  const { items: users, pagination } = await userService.listUsers(
    session.user.role,
    { page: 1, limit: 20 },
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Administration
        </h1>
        <p className="text-sm text-muted-foreground">
          Role-protected server page restricted to{" "}
          <code className="font-mono text-xs">ADMIN</code> accounts.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Registered users ({pagination.total})
          </CardTitle>
          <CardDescription>
            Retrieved through the RBAC-protected{" "}
            <code className="font-mono text-xs">userService.listUsers()</code>{" "}
            boundary.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {user.name}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <Badge variant="secondary">{user.role}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
