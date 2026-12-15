"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRM, statusMeta } from "@/lib/quote-data";
import type { SavedQuote } from "@/services/quoteService";
import { payablePrice } from "@/services/quoteService";
import { StatusChip } from "./status-chip";

const dotClass = {
  ready: "bg-teal",
  amber: "bg-hero-plum",
  blue: "bg-brand",
  grey: "bg-muted-foreground",
  success: "bg-teal",
} as const;

function summary(q: SavedQuote) {
  const { buildingType, staffCount, hasFryer, annualRevenue } = q.input;
  return [
    buildingType === "WOOD" ? "Wooden" : "Concrete",
    `${staffCount} staff`,
    hasFryer ? "fryer" : "no fryer",
    `${formatRM(annualRevenue)} a year`,
  ].join(" · ");
}

export function QuoteList({ quotes }: { quotes: SavedQuote[] }) {
  if (quotes.length === 0) {
    return (
      <section id="your-quotes" className="scroll-mt-6">
        <h2 className="text-[1.75rem] leading-none font-bold tracking-tight md:text-4xl">Your quotes</h2>
        <p className="mt-4 text-sm text-muted-foreground">No quotes yet. Get your first one above.</p>
      </section>
    );
  }

  return (
    <section id="your-quotes" className="scroll-mt-6">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-[1.75rem] leading-none font-bold tracking-tight md:text-4xl">Your quotes</h2>
        <p className="pb-0.5 text-xs text-muted-foreground">{quotes.length} saved</p>
      </div>

      <ol className="relative mt-6 border-l-2 border-dashed border-border pl-6 md:pl-8">
        {quotes.map((q) => {
          const meta = statusMeta[q.status];
          const amount = payablePrice(q);

          return (
            <li key={q.id} className="relative pb-8 last:pb-0">
              <span
                aria-hidden
                className={cn(
                  "absolute top-1.5 -left-[calc(1.5rem+5px)] size-2.5 rounded-full ring-4 ring-background md:-left-[calc(2rem+5px)]",
                  dotClass[meta.tone],
                )}
              />
              <Link
                href={`/quote/${q.id}`}
                className="group block rounded-[1.1rem] outline-none transition hover:bg-card/80 focus-visible:ring-[3px] focus-visible:ring-ring/40"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-semibold group-hover:text-brand">{q.cafeName}</p>
                  <StatusChip status={q.status} />
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {q.reference ?? q.id} · {q.createdAt}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{summary(q)}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="tabular-nums">
                    {q.status === "COUNTER_OFFERED" && q.underwriterPrice != null && (
                      <span className="mr-2 text-sm text-muted-foreground line-through">
                        {formatRM(q.price)}
                      </span>
                    )}
                    <span
                      className={cn(
                        "text-lg font-bold",
                        q.status === "DECLINED" && "text-muted-foreground line-through",
                      )}
                    >
                      {formatRM(amount)}
                    </span>
                    <span className="text-sm text-muted-foreground"> / year</span>
                  </p>
                  <ChevronRight
                    className="size-5 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-brand"
                    aria-hidden
                  />
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
