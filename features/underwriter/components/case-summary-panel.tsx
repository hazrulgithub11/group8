"use client";

import { ClipboardList, Loader2, RefreshCw } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { summarizeCase } from "@/features/underwriter/actions";
import { formatDateTime } from "@/features/underwriter/format";
import { cn } from "@/lib/utils";
import type { UnderwriterBrief } from "@/schemas/underwriter-summary.schema";

const ACTION_LABELS: Record<UnderwriterBrief["suggestedAction"], string> = {
  APPROVE: "Accept",
  COUNTER_OFFER: "Counter-offer",
  DECLINE: "Decline",
  NEEDS_MORE_INFO: "Ask for more information",
};

const SEVERITY_STYLES: Record<
  UnderwriterBrief["riskFlags"][number]["severity"],
  string
> = {
  HIGH: "bg-promo-blush text-foreground",
  MEDIUM: "bg-brand-soft text-foreground",
  LOW: "bg-muted text-muted-foreground",
};

function BriefList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/** Rule-based brief for the underwriter, built on demand and saved. */
export function CaseSummaryPanel({
  caseId,
  summary,
  generatedAt,
}: {
  caseId: string;
  summary: UnderwriterBrief | null;
  generatedAt: string | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function generate() {
    setError(null);
    startTransition(async () => {
      const result = await summarizeCase(caseId);
      if (result.error) setError(result.error);
    });
  }

  return (
    <section
      aria-labelledby="case-summary-heading"
      className="border-t px-5 py-6 sm:px-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="case-summary-heading"
          className="flex items-center gap-2 text-xl font-semibold"
        >
          <ClipboardList className="size-5 text-brand" aria-hidden="true" />
          Case summary
        </h2>
        <Button
          type="button"
          variant={summary ? "outline" : "default"}
          size="sm"
          onClick={generate}
          disabled={pending}
        >
          {pending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : summary ? (
            <RefreshCw aria-hidden="true" />
          ) : (
            <ClipboardList aria-hidden="true" />
          )}
          {pending ? "Summarizing…" : summary ? "Refresh" : "Generate summary"}
        </Button>
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {summary ? (
        <div className="mt-4 space-y-4" aria-busy={pending}>
          <p className="font-semibold">{summary.headline}</p>
          <p className="text-sm leading-relaxed">{summary.businessSummary}</p>

          {summary.riskFlags.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold">Risk flags</h3>
              <ul className="mt-1.5 space-y-2">
                {summary.riskFlags.map((flag) => (
                  <li key={flag.factor} className="text-sm">
                    <span
                      className={cn(
                        "mr-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold",
                        SEVERITY_STYLES[flag.severity],
                      )}
                    >
                      {flag.severity.charAt(0) +
                        flag.severity.slice(1).toLowerCase()}
                    </span>
                    <span className="font-medium">{flag.factor}:</span>{" "}
                    {flag.detail}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <BriefList
            title="Safety measures mentioned"
            items={summary.mitigations}
          />
          <BriefList
            title="Customer requests"
            items={summary.customerRequests}
          />
          <BriefList title="Open questions" items={summary.openQuestions} />

          <div className="rounded-xl bg-panel px-4 py-3 text-sm">
            <p>
              <span className="font-semibold">Suggested: </span>
              {ACTION_LABELS[summary.suggestedAction]}
            </p>
            <p className="mt-1 text-muted-foreground">
              {summary.suggestedActionReason}
            </p>
          </div>

          <p className="text-xs text-muted-foreground">
            Built from the customer&apos;s answers and the pricing rules
            {generatedAt ? ` on ${formatDateTime(generatedAt)}` : ""}. It is
            advice only: you make the decision.
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          Get a short brief of this case: the main risks, what is still unknown,
          and a suggested decision.
        </p>
      )}
    </section>
  );
}
