"use client";

import Link from "next/link";
import { ClipboardList, Inbox, LogOut, Send, ShieldCheck, Users } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { LoadingSpinner } from "@/components/feedback/loading-spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { agentApi, AgentApiError } from "@/services/agent-api";
import { AssignedCases, type AgentView } from "./assigned-cases";

type SessionState = "loading" | "guest" | "agent" | "error";
const navigation = [
  { view: "assigned", label: "Assigned cases", icon: ClipboardList },
  { view: "clients", label: "Clients", icon: Users },
  { view: "incoming", label: "Incoming", icon: Inbox },
  { view: "outgoing", label: "Outgoing", icon: Send },
] as const;

export function AgentDashboard() {
  const [session, setSession] = useState<SessionState>("loading");
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState<AgentView>("assigned");

  useEffect(() => {
    const controller = new AbortController();
    agentApi.session(controller.signal)
      .then(({ agent }) => {
        if (!controller.signal.aborted) setSession(agent ? "agent" : "guest");
      })
      .catch(() => {
        if (!controller.signal.aborted) setSession("error");
      });
    return () => controller.abort();
  }, [attempt]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      await agentApi.signIn(String(form.get("email")), String(form.get("password")));
      setView("assigned");
      setSession("agent");
    } catch (cause) {
      setError(cause instanceof AgentApiError ? cause.message : "Could not sign in. Try again.");
    } finally {
      setPending(false);
    }
  }

  async function signOut() {
    setPending(true);
    setError("");
    try {
      await agentApi.signOut();
      setSession("guest");
    } catch {
      setError("Could not sign out. Try again.");
    } finally {
      setPending(false);
    }
  }

  const sessionExpired = useCallback(() => {
    setSession("guest");
    setError("Your session expired. Sign in again to see your cases.");
  }, []);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex flex-wrap items-center gap-3 bg-foreground px-4 py-3 text-primary-foreground sm:px-6 lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:items-stretch lg:gap-8 lg:px-5 lg:py-7">
        <Link href="/agent" className="flex items-center gap-3 rounded-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-soft">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          Agent workspace
        </Link>
        {session === "agent" && (
          <>
            <Button
              type="button"
              variant="ghost"
              disabled={pending}
              className="ml-auto text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground lg:order-last lg:mt-auto lg:ml-0 lg:justify-start"
              onClick={signOut}
            >
              <LogOut aria-hidden /> {pending ? "Signing out…" : "Sign out"}
            </Button>
            <nav aria-label="Agent navigation" className="flex w-full gap-1 overflow-x-auto lg:mt-2 lg:flex-col">
              {navigation.map(({ view: tab, label, icon: Icon }) => (
                <button
                  key={tab}
                  type="button"
                  aria-current={view === tab ? "page" : undefined}
                  onClick={() => setView(tab)}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold whitespace-nowrap transition hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-brand-soft",
                    view === tab ? "bg-primary-foreground/14 text-primary-foreground" : "text-primary-foreground/75",
                  )}
                >
                  <Icon className="size-4" aria-hidden /> {label}
                </button>
              ))}
            </nav>
          </>
        )}
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-7 lg:px-9 lg:py-9">
        {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/25 bg-card p-3 text-sm font-medium text-destructive">{error}</p>}
        {session === "loading" && <LoadingSpinner label="Checking agent session…" />}
        {session === "error" && (
          <div className="mx-auto max-w-md rounded-xl border bg-card p-6">
            <p role="alert" className="mb-4">Could not check your session.</p>
            <Button onClick={() => { setSession("loading"); setAttempt(attempt + 1); }}>Try again</Button>
          </div>
        )}
        {session === "guest" && (
          <form onSubmit={signIn} className="mx-auto mt-6 max-w-sm space-y-5 rounded-xl border bg-card p-6 shadow-xs sm:mt-16 sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight">Agent sign in</h1>
            <div className="space-y-2">
              <Label htmlFor="agent-email">Email</Label>
              <Input id="agent-email" name="email" type="email" autoComplete="username" required maxLength={254} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="agent-password">Password</Label>
              <Input id="agent-password" name="password" type="password" autoComplete="current-password" required maxLength={1024} />
            </div>
            <Button className="w-full" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
          </form>
        )}
        {session === "agent" && (
          <AssignedCases view={view} onViewChange={setView} onSessionExpired={sessionExpired} />
        )}
      </main>
    </div>
  );
}
