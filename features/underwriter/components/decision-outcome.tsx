import { CircleCheck, CircleX, HandCoins } from "lucide-react";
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
  nextCase: QuoteCase | undefined;
}) {
  const declined = quote.status === "DECLINED";
  const Icon = declined
    ? CircleX
    : quote.status === "COUNTER_OFFERED"
      ? HandCoins
      : CircleCheck;

  return (
    <div role="status" className="space-y-5">
      <div className="flex items-start gap-3">
        <Icon
          aria-hidden="true"
          className={cn(
            "mt-1 size-5 shrink-0",
            declined ? "text-destructive" : "text-(--approve)",
          )}
        />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            {STATUS_LABELS[quote.status]}
          </h2>
          {quote.decidedAt ? (
            <p className="text-sm text-muted-foreground">
              {formatDateTime(quote.decidedAt)}
            </p>
          ) : null}
        </div>
      </div>

      {quote.finalPrice !== null ? (
        <div>
          <p className="text-sm text-muted-foreground">
            Yearly price for the customer
          </p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">
            {formatMoney(quote.finalPrice)}
          </p>
        </div>
      ) : null}

      {quote.underwriterNote ? (
        <div>
          <p className="text-sm text-muted-foreground">
            {declined ? "Reason" : "Note"} for the customer
          </p>
          <p className="mt-1 break-words whitespace-pre-line">
            {quote.underwriterNote}
          </p>
        </div>
      ) : null}

      <Button asChild size="lg" className="w-full">
        {nextCase ? (
          <Link href={`/underwriter/${nextCase.id}`}>
            <span className="truncate">Review {nextCase.businessName}</span>
          </Link>
        ) : (
          <Link href="/underwriter">Back to all cases</Link>
        )}
      </Button>
    </div>
  );
}
