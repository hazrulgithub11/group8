import Link from "next/link";

import { RiskLabel } from "@/features/underwriter/components/risk-label";
import {
  describeBusiness,
  formatDateTime,
  formatMoney,
  formatWaiting,
  STATUS_LABELS,
} from "@/features/underwriter/format";
import type { QuoteCase } from "@/features/underwriter/types";
import { getRiskLevel } from "@/services/decision.service";

const COLUMNS =
  "md:grid md:grid-cols-[1.4fr_1.6fr_5rem_6rem_9rem] md:items-center md:gap-6";

export function CaseTable({
  cases,
  view,
}: {
  cases: QuoteCase[];
  view: "waiting" | "decided";
}) {
  const waiting = view === "waiting";

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <div
        aria-hidden="true"
        className={`hidden border-b px-5 py-2.5 text-sm text-muted-foreground ${COLUMNS}`}
      >
        <span>Business</span>
        <span>Why it was referred</span>
        <span>Risk</span>
        <span className="text-right">
          {waiting ? "Suggested" : "Final price"}
        </span>
        <span className="text-right">{waiting ? "Waiting" : "Decision"}</span>
      </div>
      <ul className="divide-y">
        {cases.map((quote) => (
          <li key={quote.id}>
            <Link
              href={`/underwriter/${quote.id}`}
              className={`flex flex-col gap-2 px-5 py-4 outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset ${COLUMNS}`}
            >
              <span className="min-w-0">
                <span className="block font-medium break-words">
                  {quote.businessName}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {describeBusiness(quote.input)}
                </span>
              </span>
              <span className="text-sm">
                {quote.result.referReasons.map((reason) => (
                  <span key={reason} className="block">
                    {reason}
                  </span>
                ))}
              </span>
              <span>
                <span className="sr-only">Risk: </span>
                <RiskLabel level={getRiskLevel(quote.result)} />
              </span>
              <span className="font-medium tabular-nums md:text-right">
                <span className="text-sm font-normal text-muted-foreground md:sr-only">
                  {waiting ? "Suggested price " : "Final price "}
                </span>
                {waiting
                  ? formatMoney(quote.result.price)
                  : quote.finalPrice === null
                    ? "None"
                    : formatMoney(quote.finalPrice)}
              </span>
              <span className="text-sm tabular-nums md:text-right">
                {waiting ? (
                  <>
                    <span className="text-muted-foreground md:sr-only">
                      Waiting{" "}
                    </span>
                    {formatWaiting(quote.createdAt)}
                  </>
                ) : (
                  <>
                    <span className="block">{STATUS_LABELS[quote.status]}</span>
                    {quote.decidedAt ? (
                      <span className="block text-muted-foreground">
                        {formatDateTime(quote.decidedAt)}
                      </span>
                    ) : null}
                  </>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
