"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { RiskLabel } from "@/features/underwriter/components/risk-label";
import type { QuoteCase } from "@/features/underwriter/types";
import { cn } from "@/lib/utils";
import { getRiskLevel } from "@/services/decision.service";

export function CaseRow({
  quote,
  href,
  active,
  detail,
}: {
  quote: QuoteCase;
  href: string;
  active: boolean;
  detail: string;
}) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={active ? "true" : undefined}
        onClick={() => {
          // On small screens the case opens below the list, so bring it up.
          if (window.innerWidth < 1024) {
            document
              .getElementById("case-review")
              ?.scrollIntoView({ block: "start" });
          }
        }}
        className={cn(
          "flex w-full items-start gap-3 border-l-3 px-4 py-4 transition hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring",
          active ? "border-l-brand bg-secondary/65" : "border-l-transparent",
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-semibold break-words">
              {quote.businessName}
            </span>
            <span className="font-mono text-[0.65rem] text-muted-foreground">
              #{quote.reference}
            </span>
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            {detail}
          </span>
        </span>
        <RiskLabel level={getRiskLevel(quote.result)} />
        <ArrowRight
          className={cn(
            "mt-1 size-4 shrink-0",
            active ? "text-brand" : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}
