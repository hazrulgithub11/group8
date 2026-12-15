import Link from "next/link";
import { ArrowRight, Database, Lock, Server } from "lucide-react";
import { appConfig } from "@/config/app";
import { ROUTES } from "@/config/routes";
import { AppHeader } from "@/components/layout/app-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const FOUNDATION_CAPABILITIES = [
  {
    icon: Database,
    title: "PostgreSQL + Prisma 7",
    description:
      "Singleton driver-adapter client, SQL migrations, typed repositories, and idempotent seeding.",
  },
  {
    icon: Lock,
    title: "Auth + RBAC Foundation",
    description:
      "Better Auth database sessions, scrypt password hashing, Next.js 16 proxy redirects, and server-side role guards.",
  },
  {
    icon: Server,
    title: "Layered API Architecture",
    description:
      "Zod-validated Route Handlers, centralized error translation, structured logging, and strict server/client boundaries.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-10 px-4 py-16 sm:px-6">
        <section className="max-w-2xl space-y-4">
          <Badge variant="secondary" className="font-mono text-xs">
            Next.js App Router Foundation
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {appConfig.name}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {appConfig.description}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button asChild className="gap-2">
              <Link href={ROUTES.dashboard}>
                Open dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={ROUTES.login}>Sign in</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href={ROUTES.register}>Create account</Link>
            </Button>
          </div>
        </section>

        <section
          aria-label="Foundation capabilities"
          className="grid gap-4 md:grid-cols-3"
        >
          {FOUNDATION_CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader>
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md border border-border bg-secondary">
                  <Icon className="h-4 w-4 text-foreground" aria-hidden="true" />
                </div>
                <CardTitle className="text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  {description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}
