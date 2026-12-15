"use client";

import { ArrowRight, FileText, Inbox, RefreshCw, Send, Users } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { LoadingSpinner } from "@/components/feedback/loading-spinner";
import { Button } from "@/components/ui/button";
import { formatRM, statusMeta } from "@/lib/quote-data";
import { cn } from "@/lib/utils";
import { agentApi, AgentApiError } from "@/services/agent-api";
import type { AgentCase } from "@/types/quote";
import { caseReference, clientLabel, formatCaseTime } from "./case-display";
import { CaseReview } from "./case-review";

export type AgentView = "assigned" | "clients" | "incoming" | "outgoing";
type Queues = { assigned: AgentCase[]; outgoing: AgentCase[] };

const views = {
  assigned: { title: "Assigned cases", description: "Review café details and send cases to underwriting.", empty: "No cases are assigned to you.", icon: FileText },
  clients: { title: "Clients", description: "Find clients with cases assigned to you.", empty: "Your clients will appear here when you receive assignments.", icon: Users },
  incoming: { title: "Incoming", description: "Customer review requests assigned to you.", empty: "No incoming review requests.", icon: Inbox },
  outgoing: { title: "Outgoing", description: "Cases and review notes you sent to underwriting.", empty: "You haven’t forwarded any cases yet.", icon: Send },
};

export function AssignedCases({ view, onViewChange, onSessionExpired }: {
  view: AgentView;
  onViewChange: (view: AgentView) => void;
  onSessionExpired: () => void;
}) {
  const [queues, setQueues] = useState<Queues | null>(null);
  const [selected, setSelected] = useState<string>();
  const [refreshing, setRefreshing] = useState(true);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const reviewPanel = useRef<HTMLDivElement>(null);

  const refresh = useCallback(() => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    Promise.all([agentApi.cases(controller.signal), agentApi.cases(controller.signal, true)])
      .then(([assigned, outgoing]) => {
        if (!controller.signal.aborted) setQueues({ assigned, outgoing });
      })
      .catch((cause) => {
        if (controller.signal.aborted) return;
        if (cause instanceof AgentApiError && cause.status === 403) onSessionExpired();
        else setError("Could not load cases. Refresh to try again.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setRefreshing(false);
      });
  }, [onSessionExpired]);

  useEffect(() => {
    refresh();
    return () => request.current?.abort();
  }, [refresh]);

  function refreshFromButton() {
    setRefreshing(true);
    setError("");
    refresh();
  }

  const model = views[view];
  const shown = view === "outgoing" ? queues?.outgoing ?? []
    : view === "clients" ? [...(queues?.assigned ?? []), ...(queues?.outgoing ?? [])]
    : queues?.assigned ?? [];
  const clients = new Map<string, { label: string; cases: AgentCase[] }>();
  if (view === "clients") {
    for (const quote of shown) {
      const group = clients.get(quote.client.id);
      if (group) group.cases.push(quote);
      else clients.set(quote.client.id, { label: clientLabel(quote), cases: [quote] });
    }
  }
  const selectedCase = shown.find(({ id }) => id === selected) ?? shown[0];
  const count = view === "clients" ? clients.size : shown.length;

  function chooseCase(id: string) {
    setSelected(id);
    if (window.innerWidth < 1024) reviewPanel.current?.scrollIntoView?.({ block: "start" });
  }

  function onForwarded(quote: AgentCase) {
    request.current?.abort();
    setRefreshing(false);
    setQueues((current) => current && ({
      assigned: current.assigned.filter(({ id }) => id !== quote.id),
      outgoing: [quote, ...current.outgoing.filter(({ id }) => id !== quote.id)],
    }));
    setSelected(quote.id);
    onViewChange("outgoing");
  }

  function caseRow(quote: AgentCase) {
    const reference = quote.reference ?? caseReference(quote.id);
    const active = quote.id === selectedCase?.id;
    return (
      <li key={quote.id}>
        <button
          type="button"
          aria-pressed={active}
          aria-label={`Review case ${reference}`}
          onClick={() => chooseCase(quote.id)}
          className={cn(
            "group flex w-full items-start gap-3 border-l-3 px-4 py-4 text-left transition hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring",
            active ? "border-brand bg-secondary/65" : "border-transparent",
          )}
        >
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-semibold">{quote.cafeName}</span>
              <span className="font-mono text-[0.65rem] text-muted-foreground">#{reference}</span>
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {view === "incoming" ? `Requested ${formatCaseTime(quote.reviewRequestedAt)}`
                : view === "outgoing" ? `Forwarded ${formatCaseTime(quote.forwardedAt)}`
                : `${formatRM(quote.price, 2)} indicative`}
            </span>
            {view === "outgoing" && quote.agentNote && (
              <span className="mt-2 line-clamp-2 text-sm text-muted-foreground">{quote.agentNote}</span>
            )}
          </span>
          <ArrowRight className={cn("mt-0.5 size-4 shrink-0", active ? "text-brand" : "text-muted-foreground")} aria-hidden />
        </button>
      </li>
    );
  }

  return (
    <div className="mx-auto max-w-[92rem]">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-5 lg:mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{model.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{model.description}</p>
        </div>
        <Button type="button" variant="outline" disabled={refreshing} onClick={refreshFromButton}>
          <RefreshCw className={cn(refreshing && "animate-spin")} aria-hidden /> Refresh
        </Button>
      </header>
      {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      {refreshing && !queues && <LoadingSpinner label="Loading cases…" />}
      {queues && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(17rem,0.85fr)_minmax(0,1.4fr)]">
          <section aria-label={model.title} className="overflow-hidden rounded-xl border bg-card shadow-xs">
            <div className="flex items-center gap-2.5 border-b px-4 py-3.5">
              <model.icon className="size-4 text-brand" aria-hidden />
              <h2 className="text-sm font-semibold">{view === "clients" ? "Client list" : view === "outgoing" ? "Sent to underwriting" : "Pending review"}</h2>
              <span className="ml-auto rounded-md bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums">{count}</span>
            </div>
            {shown.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">{model.empty}</p>
            ) : view === "clients" ? (
              <div className="divide-y">
                {[...clients].map(([id, { label, cases }]) => (
                  <section key={id}>
                    <h3 className="break-all bg-muted/45 px-4 py-2.5 text-xs font-semibold">{label}</h3>
                    <ul className="divide-y">{cases.map(caseRow)}</ul>
                  </section>
                ))}
              </div>
            ) : <ul className="divide-y">{shown.map(caseRow)}</ul>}
          </section>
          <div ref={reviewPanel} className="min-w-0 scroll-mt-4">
            {selectedCase ? (
              <CaseReview
                key={selectedCase.id}
                id={selectedCase.id}
                onForwarded={onForwarded}
                onSessionExpired={onSessionExpired}
              />
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-card/60 p-6 text-center">
                <model.icon className="size-6 text-muted-foreground" aria-hidden />
                <p className="text-sm text-muted-foreground">Case details will appear here when you have a case to review.</p>
              </div>
            )}
            {view === "outgoing" && selectedCase && selectedCase.status !== "REFERRED" && (
              <p className="mt-3 text-sm text-muted-foreground">Customer quote status · {statusMeta[selectedCase.status].label}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
