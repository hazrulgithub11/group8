import { ChevronRight } from "lucide-react";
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
  "md:grid md:grid-cols-[1.4fr_1.5fr_7rem_6rem_9rem_1.25rem] md:items-center md:gap-5";

export function CaseTable({
  cases,
  view,
}: {
  cases: QuoteCase[];
  view: "waiting" | "decided";
}) {
  const waiting = view === "waiting";

  return (
    <div>
      <div
        aria-hidden="true"
        className={`hidden px-5 pb-2 text-xs text-muted-foreground sm:px-7 ${COLUMNS}`}
      >
        <span>Business</span>
        <span>Why it was referred</span>
        <span>Risk</span>
        <span className="text-right">
          {waiting ? "Suggested" : "Final price"}
        </span>
        <span className="text-right">{waiting ? "Waiting" : "Decision"}</span>
        <span />
      </div>
      <ul className="divide-y border-t">
        {cases.map((quote) => (
          <li key={quote.id}>
            <Link
              href={`/underwriter/${quote.id}`}
              className={`group relative flex flex-col items-start gap-2 px-5 py-5 transition outline-none hover:bg-panel sm:px-7 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset ${COLUMNS}`}
            >
              <span className="min-w-0">
                <span className="block font-semibold break-words group-hover:text-brand">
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
              <span className="text-lg font-bold tabular-nums md:text-right">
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
              <ChevronRight
                aria-hidden="true"
                className="absolute top-5 right-4 size-5 text-muted-foreground group-hover:text-brand md:static"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
