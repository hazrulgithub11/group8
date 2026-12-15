import { CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  formatDateTime,
  formatMoney,
  STATUS_LABELS,
} from "@/features/underwriter/format";
import type { QuoteCase } from "@/features/underwriter/types";
import { cn } from "@/lib/utils";

export function DecisionOutcome({
  quote,
  nextCase,
}: {
  quote: QuoteCase;
  nextCase?: QuoteCase;
}) {
  const declined = quote.status === "DECLINED";
  const Icon = declined ? XCircle : CheckCircle2;

  return (
    <section
      role="status"
      className={cn(
        "rounded-lg border p-4",
        declined ? "bg-promo-blush/40" : "bg-teal-soft/40",
      )}
    >
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4" aria-hidden="true" />
        {STATUS_LABELS[quote.status]}
        {quote.finalPrice === null
          ? null
          : ` at ${formatMoney(quote.finalPrice)} a year`}
      </h3>
      {quote.decidedAt ? (
        <p className="mt-1.5 text-xs text-muted-foreground">
          {formatDateTime(quote.decidedAt)}
        </p>
      ) : null}
      {quote.underwriterNote ? (
        <p className="mt-2 text-sm break-words whitespace-pre-wrap">
          {quote.underwriterNote}
        </p>
      ) : null}
      {nextCase ? (
        <Button asChild className="mt-3 max-w-full">
          <Link href={`/underwriter/waiting?case=${nextCase.id}`}>
            <span className="truncate">Review {nextCase.businessName}</span>
          </Link>
        </Button>
      ) : null}
    </section>
  );
}
