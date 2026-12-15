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
  "md:grid md:grid-cols-[1.3fr_1.4fr_7rem_6rem_8.5rem_1rem] md:items-center md:gap-4";

export function CaseTable({
  cases,
  view,
  now,
}: {
  cases: QuoteCase[];
  view: "waiting" | "decided";
  now: number;
}) {
  const waiting = view === "waiting";

  return (
    <div className="-mx-4">
      <div
        aria-hidden="true"
        className={`hidden bg-panel px-4 py-2 text-xs font-medium text-muted-foreground ${COLUMNS}`}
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
      <ul className="divide-y border-t md:border-t-0">
        {cases.map((quote) => (
          <li key={quote.id}>
            <Link
              href={`/underwriter/${quote.id}`}
              className={`group relative flex flex-col items-start gap-1.5 px-4 py-3 text-sm outline-none hover:bg-panel focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset ${COLUMNS}`}
            >
              <span className="min-w-0">
                <span className="block font-semibold break-words group-hover:text-brand">
                  {quote.businessName}
                </span>
                <span className="block text-xs text-muted-foreground">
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
              <span className="font-semibold tabular-nums md:text-right">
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
                    {formatWaiting(quote.createdAt, now)}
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
                className="absolute top-3.5 right-4 size-4 text-muted-foreground group-hover:text-brand md:static"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
