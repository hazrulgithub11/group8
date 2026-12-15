import { ArrowLeft, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CaseSummaryPanel } from "@/features/underwriter/components/case-summary-panel";
import { AnswerList } from "@/features/underwriter/components/answer-list";
import { DecisionForm } from "@/features/underwriter/components/decision-form";
import { DecisionOutcome } from "@/features/underwriter/components/decision-outcome";
import { PriceSteps } from "@/features/underwriter/components/price-steps";
import { RiskLabel } from "@/features/underwriter/components/risk-label";
import { UnderwriterHero } from "@/features/underwriter/components/underwriter-hero";
import { getCase, listCases } from "@/features/underwriter/data";
import {
  byLongestWait,
  formatDateTime,
  formatMoney,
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
      <UnderwriterHero>
        <Link
          href="/underwriter"
          className="mt-8 inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-white/80 outline-none hover:text-white focus-visible:ring-[3px] focus-visible:ring-white/70"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All cases
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div className="min-w-0">
            <h1 className="text-[2.2rem] leading-[1.05] font-bold tracking-tight break-words sm:text-5xl">
              {quote.businessName}
            </h1>
            <p className="mt-3 text-white/80">
              Case {quote.id}, submitted {formatDateTime(quote.createdAt)}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-sm text-white/80">Suggested yearly price</p>
            <p className="mt-1 text-[2.75rem] leading-none font-bold tracking-tight tabular-nums">
              {formatMoney(quote.result.price)}
            </p>
          </div>
        </div>
      </UnderwriterHero>

      <div className="relative mx-auto -mt-16 grid max-w-6xl items-start gap-5 px-3 pb-16 sm:px-6 lg:grid-cols-[1fr_23rem]">
        <div className="min-w-0 overflow-hidden rounded-[1.25rem] bg-card shadow-[0_18px_40px_-24px_rgb(14_11_200/0.45)]">
          <section className="bg-panel px-5 py-6 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <TriangleAlert
                  className="size-5 text-brand"
                  aria-hidden="true"
                />
                {waiting
                  ? "Why this needs your review"
                  : "Why this was referred"}
              </h2>
              <div className="flex items-center gap-3">
                {waiting ? (
                  <span className="text-sm text-muted-foreground tabular-nums">
                    Waiting {formatWaiting(quote.createdAt).toLowerCase()}
                  </span>
                ) : null}
                <RiskLabel level={getRiskLevel(quote.result)} />
              </div>
            </div>
            <ul className="mt-3 space-y-1 pl-7">
              {quote.result.referReasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </section>
          <CaseSummaryPanel
            caseId={quote.id}
            summary={quote.aiSummary}
            generatedAt={quote.aiSummaryAt}
          />
          <section className="border-t px-5 py-6 sm:px-7">
            <h2 className="mb-4 text-xl font-semibold">
              Customer&apos;s answers
            </h2>
            <AnswerList input={quote.input} result={quote.result} />
          </section>
          <section className="border-t px-5 py-6 sm:px-7">
            <h2 className="mb-4 text-xl font-semibold">Why this price?</h2>
            <PriceSteps result={quote.result} />
          </section>
        </div>

        <aside
          aria-label="Decision"
          className="rounded-[1.25rem] bg-card p-5 shadow-[0_18px_40px_-24px_rgb(14_11_200/0.45)] sm:p-6 lg:sticky lg:top-6"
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
