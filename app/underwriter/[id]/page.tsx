import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AnswerList } from "@/features/underwriter/components/answer-list";
import { DecisionForm } from "@/features/underwriter/components/decision-form";
import { DecisionOutcome } from "@/features/underwriter/components/decision-outcome";
import {
  PageHeader,
  Panel,
  StatStrip,
} from "@/features/underwriter/components/panel";
import { PriceSteps } from "@/features/underwriter/components/price-steps";
import { RiskLabel } from "@/features/underwriter/components/risk-label";
import { getCase, listCases } from "@/features/underwriter/data";
import {
  byLongestWait,
  formatDateTime,
  formatMoney,
  formatWaiting,
  STATUS_LABELS,
} from "@/features/underwriter/format";
import { getRiskLevel } from "@/services/decision.service";

export default async function UnderwriterCasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = await getCase(id);
  // Automatically quoted cases never reach an underwriter.
  if (!quote || (quote.status !== "REFERRED" && quote.decidedAt === null)) {
    notFound();
  }

  const waiting = quote.status === "REFERRED";
  const nextCase = waiting
    ? undefined
    : (await listCases())
        .filter((item) => item.status === "REFERRED")
        .sort(byLongestWait)[0];

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="mb-2 flex items-center gap-1 text-sm text-muted-foreground"
      >
        <Link
          href={waiting ? "/underwriter" : "/underwriter/decided"}
          className="rounded-sm outline-none hover:text-brand focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {waiting ? "Dashboard" : "Decided cases"}
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span aria-current="page">{quote.id}</span>
      </nav>
      <PageHeader
        title={quote.businessName}
        description={`Submitted ${formatDateTime(quote.createdAt)}`}
      />

      <StatStrip
        stats={[
          {
            label: "Suggested yearly price",
            value: formatMoney(quote.result.price),
          },
          {
            label: "Risk",
            value: <RiskLabel level={getRiskLevel(quote.result)} />,
          },
          { label: "Status", value: STATUS_LABELS[quote.status] },
          waiting
            ? { label: "Waiting", value: formatWaiting(quote.createdAt) }
            : {
                label: "Final yearly price",
                value:
                  quote.finalPrice === null
                    ? "None"
                    : formatMoney(quote.finalPrice),
              },
        ]}
      />

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-4">
          <Panel title="Why this was referred">
            <ul className="list-disc space-y-1.5 pl-5 text-sm marker:text-brand">
              {quote.result.referReasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </Panel>
          <Panel title="Customer's answers">
            <AnswerList input={quote.input} result={quote.result} />
          </Panel>
          <Panel title="Why this price?">
            <PriceSteps result={quote.result} />
          </Panel>
        </div>

        <aside
          aria-label="Decision"
          className="rounded-xl border bg-card p-4 xl:sticky xl:top-5"
        >
          {waiting ? (
            <DecisionForm
              key={quote.id}
              caseId={quote.id}
              suggestedPrice={quote.result.price}
            />
          ) : (
            <DecisionOutcome quote={quote} nextCase={nextCase} />
          )}
        </aside>
      </div>
    </>
  );
}
