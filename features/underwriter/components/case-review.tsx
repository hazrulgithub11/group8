import { MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CaseChat } from "@/features/underwriter/components/case-chat";
import { CaseSummaryPanel } from "@/features/underwriter/components/case-summary-panel";
import { DecisionForm } from "@/features/underwriter/components/decision-form";
import { DecisionOutcome } from "@/features/underwriter/components/decision-outcome";
import { PriceSteps } from "@/features/underwriter/components/price-steps";
import { Questionnaire } from "@/features/underwriter/components/questionnaire";
import { RiskLabel } from "@/features/underwriter/components/risk-label";
import {
  formatDateTime,
  formatMoney,
  formatWaiting,
  STATUS_LABELS,
} from "@/features/underwriter/format";
import type { QuoteCase } from "@/features/underwriter/types";
import { getRiskLevel } from "@/services/decision.service";

/** The open case, laid out like the agent's case review. */
export function CaseReview({
  quote,
  nextCase,
}: {
  quote: QuoteCase;
  /** Offered once this case is decided. */
  nextCase?: QuoteCase;
}) {
  const waiting = quote.status === "REFERRED";

  return (
    <article
      aria-labelledby="case-title"
      className="overflow-hidden rounded-xl border bg-card shadow-xs"
    >
      <header className="flex flex-wrap justify-between gap-4 border-b bg-panel/55 px-5 py-5 sm:px-6">
        <div className="min-w-0">
          <p className="font-mono text-xs tracking-wide text-muted-foreground">
            #{quote.reference}
          </p>
          <h2
            id="case-title"
            className="mt-1 text-2xl font-bold tracking-tight break-words"
          >
            {quote.businessName}
          </h2>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <a href="#case-chat">
              <MessageCircle aria-hidden="true" /> Chat with the agent
            </a>
          </Button>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <RiskLabel level={getRiskLevel(quote.result)} />
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold">
            {STATUS_LABELS[quote.status]}
          </span>
        </div>
      </header>

      <div className="space-y-5 p-5 sm:p-6">
        {waiting ? null : <DecisionOutcome quote={quote} nextCase={nextCase} />}

        <dl className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              Indicative annual premium
            </dt>
            <dd className="mt-1 text-xl font-bold tabular-nums">
              {formatMoney(quote.result.price)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              Review requested
            </dt>
            <dd className="mt-1 text-sm">
              {formatDateTime(quote.createdAt)}
              {waiting ? (
                <span className="block text-muted-foreground">
                  Waiting {formatWaiting(quote.createdAt).toLowerCase()}
                </span>
              ) : null}
            </dd>
          </div>
        </dl>

        <section className="rounded-lg border border-brand-soft bg-brand-soft/30 p-4">
          <h3 className="text-sm font-semibold">Why this case was referred</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
            {quote.result.referReasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </section>

        {quote.agentNote ? (
          <section className="rounded-lg border p-4">
            <h3 className="text-sm font-semibold">Note from the agent</h3>
            <p className="mt-2 text-sm break-words whitespace-pre-wrap">
              {quote.agentNote}
            </p>
          </section>
        ) : null}

        <CaseSummaryPanel
          key={`summary-${quote.id}`}
          caseId={quote.id}
          summary={quote.caseSummary}
          generatedAt={quote.caseSummaryAt}
        />

        <section>
          <h3 className="text-sm font-semibold">Questionnaire</h3>
          <Questionnaire input={quote.input} result={quote.result} />
        </section>

        <section className="border-t pt-4">
          <h3 className="mb-3 text-sm font-semibold">Why this price?</h3>
          <PriceSteps result={quote.result} />
        </section>

        <CaseChat
          key={`chat-${quote.id}`}
          caseId={quote.id}
          role="UNDERWRITER"
        />

        {waiting ? (
          <DecisionForm
            key={quote.id}
            caseId={quote.id}
            suggestedPrice={quote.result.price}
          />
        ) : null}
      </div>
    </article>
  );
}
