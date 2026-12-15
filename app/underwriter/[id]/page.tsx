import { ArrowLeft, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AnswerList } from "@/features/underwriter/components/answer-list";
import { DecisionForm } from "@/features/underwriter/components/decision-form";
import { DecisionOutcome } from "@/features/underwriter/components/decision-outcome";
import { PriceSteps } from "@/features/underwriter/components/price-steps";
import { RiskLabel } from "@/features/underwriter/components/risk-label";
import { getCase, listCases } from "@/features/underwriter/data";
import {
  byLongestWait,
  formatDateTime,
  formatWaiting,
} from "@/features/underwriter/format";
import { getRiskLevel } from "@/services/decision.service";

export const dynamic = "force-dynamic";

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
      <Link
        href="/underwriter"
        className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All cases
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold tracking-tight break-words">
            {quote.businessName}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Case {quote.id}, submitted {formatDateTime(quote.createdAt)}
          </p>
        </div>
        <dl className="flex gap-8">
          <div>
            <dt className="text-sm text-muted-foreground">Risk</dt>
            <dd>
              <RiskLabel level={getRiskLevel(quote.result)} />
            </dd>
          </div>
          {waiting ? (
            <div>
              <dt className="text-sm text-muted-foreground">Waiting</dt>
              <dd className="text-sm font-medium tabular-nums">
                {formatWaiting(quote.createdAt)}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
          <section className="bg-(--risk-soft) px-5 py-5 sm:px-6">
            <h2 className="flex items-center gap-2 font-semibold">
              <TriangleAlert
                className="size-4 text-(--risk)"
                aria-hidden="true"
              />
              {waiting ? "Why this needs your review" : "Why this was referred"}
            </h2>
            <ul className="mt-2 space-y-1 pl-6">
              {quote.result.referReasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </section>
          <section className="border-t px-5 py-6 sm:px-6">
            <h2 className="mb-4 text-lg font-semibold tracking-tight">
              Customer&apos;s answers
            </h2>
            <AnswerList input={quote.input} result={quote.result} />
          </section>
          <section className="border-t px-5 py-6 sm:px-6">
            <h2 className="mb-4 text-lg font-semibold tracking-tight">
              Why this price?
            </h2>
            <PriceSteps result={quote.result} />
          </section>
        </div>

        <aside
          aria-label="Decision"
          className="rounded-lg border bg-card p-5 lg:sticky lg:top-6"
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
