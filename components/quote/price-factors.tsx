"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRM } from "@/lib/quote-data";
import { pricingConfig } from "@/config/pricing";

export function PriceFactors({
  factors,
}: {
  factors: { label: string; amount: number }[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-[1.1rem] bg-card px-5 py-4 shadow-[0_10px_24px_-20px_rgb(14_11_200/0.4)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-sm font-semibold text-brand"
      >
        What affects your price
        <ChevronDown className={cn("size-4 transition", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Base price</dt>
            <dd className="tabular-nums">{formatRM(pricingConfig.basePrice)}</dd>
          </div>
          {factors.map((f) => (
            <div key={f.label} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{f.label}</dt>
              <dd className="font-semibold text-destructive tabular-nums">+{formatRM(f.amount)}</dd>
            </div>
          ))}
          {factors.length === 0 && (
            <p className="text-xs text-teal">No risk add-ons on this quote.</p>
          )}
        </dl>
      )}
    </div>
  );
}
