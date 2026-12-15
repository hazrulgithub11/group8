"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { LoadingSpinner } from "@/components/feedback/loading-spinner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CaseChat } from "@/features/underwriter/components/case-chat";
import { formatRM, statusMeta } from "@/lib/quote-data";
import { agentApi, AgentApiError } from "@/services/agent-api";
import type { AgentCase } from "@/types/quote";
import { caseReference, clientLabel, formatCaseTime } from "./case-display";

const noteLimit = 2000;

export function CaseReview({ id, onForwarded, onSessionExpired }: {
  id: string;
  onForwarded: (quote: AgentCase) => void;
  onSessionExpired: () => void;
}) {
  const [quote, setQuote] = useState<AgentCase>();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    agentApi.detail(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setQuote(data);
      })
      .catch((cause) => {
        if (controller.signal.aborted) return;
        if (cause instanceof AgentApiError && cause.status === 403) onSessionExpired();
        else setError(cause instanceof AgentApiError ? cause.message : "Could not load this case.");
      });
    return () => controller.abort();
  }, [attempt, id, onSessionExpired]);

  async function forward(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = note.trim();
    if (!message || sending) return;

    setSending(true);
    setError("");
    try {
      const updated = await agentApi.forward(id, message);
      setQuote(updated);
      onForwarded(updated);
    } catch (cause) {
      if (cause instanceof AgentApiError && cause.status === 403) onSessionExpired();
      else setError(cause instanceof AgentApiError ? cause.message : "Could not forward this case. Try again.");
    } finally {
      setSending(false);
    }
  }

  if (!quote) {
    return (
      <section className="rounded-xl border bg-card p-6">
        {error ? (
          <>
            <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>
            <Button variant="outline" onClick={() => { setError(""); setAttempt(attempt + 1); }}>Try again</Button>
          </>
        ) : <LoadingSpinner label="Loading case details…" />}
      </section>
    );
  }

  const answers = [
    ["Building type", quote.input.buildingType === "WOOD" ? "Wood" : "Concrete"],
    ["Staff count", quote.input.staffCount],
    ["Kitchen fryer", quote.input.hasFryer ? "Yes" : "No"],
    ["Annual revenue", formatRM(quote.input.annualRevenue, 2)],
  ];

  return (
    <article aria-labelledby="case-title" className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <header className="flex flex-wrap justify-between gap-4 border-b bg-panel/55 px-5 py-5 sm:px-6">
        <div className="min-w-0">
          <p className="font-mono text-xs tracking-wide text-muted-foreground">#{quote.reference ?? caseReference(quote.id)}</p>
          <h2 id="case-title" className="mt-1 text-2xl font-bold tracking-tight">{quote.cafeName}</h2>
          <p className="mt-1 break-all text-sm text-muted-foreground">{clientLabel(quote)}</p>
        </div>
        <div>
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
            {quote.status !== "REFERRED" ? statusMeta[quote.status].label : quote.forwardedAt ? "With underwriting" : "Awaiting agent review"}
          </span>
        </div>
      </header>

      <div className="space-y-5 p-5 sm:p-6">
        <dl className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">Indicative annual premium</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums">{formatRM(quote.price, 2)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">Review requested</dt>
            <dd className="mt-1 text-sm">{formatCaseTime(quote.reviewRequestedAt)}</dd>
          </div>
        </dl>

        {quote.referReasons.length > 0 && (
          <section className="rounded-lg border border-brand-soft bg-brand-soft/30 p-4">
            <h3 className="text-sm font-semibold">Why this case was referred</h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
              {quote.referReasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          </section>
        )}

        <section>
          <h3 className="text-sm font-semibold">Questionnaire</h3>
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4 text-sm">
            {answers.map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {quote.factors.length > 0 && (
          <section className="border-t pt-4">
            <h3 className="text-sm font-semibold">Pricing factors</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {quote.factors.map(({ label, amount }) => (
                <li key={label} className="flex justify-between gap-3">
                  <span>{label}</span>
                  <span className="shrink-0 font-medium tabular-nums">{amount >= 0 ? "+" : "−"}{formatRM(Math.abs(amount), 2)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {quote.forwardedAt ? (
          <>
          <section aria-label="Forwarded to underwriting" className="rounded-lg border bg-teal-soft/40 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="size-4" aria-hidden /> Forwarded to underwriting
            </h3>
            <p className="mt-1.5 text-xs text-muted-foreground">{formatCaseTime(quote.forwardedAt)}</p>
            {quote.agentNote && <p className="mt-2 text-sm whitespace-pre-wrap break-words">{quote.agentNote}</p>}
          </section>
          <CaseChat caseId={quote.id} role="AGENT" />
          </>
        ) : (
          <form onSubmit={forward} className="space-y-3 border-t pt-4">
            <Label htmlFor="handoff-note">Note to underwriter</Label>
            <textarea
              id="handoff-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              maxLength={noteLimit}
              required
              disabled={sending}
              className="w-full resize-y rounded-lg border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
            />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground tabular-nums">{note.length}/{noteLimit}</p>
              <Button type="submit" disabled={sending || !note.trim()}>
                <Send aria-hidden /> {sending ? "Forwarding…" : "Forward to underwriter"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}
