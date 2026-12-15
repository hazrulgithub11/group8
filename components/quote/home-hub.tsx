"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LoadingSpinner } from "@/components/feedback/loading-spinner";
import { listQuotes, type SavedQuote } from "@/services/quoteService";
import { QuoteList } from "./quote-list";

export function HomeHub() {
  const [quotes, setQuotes] = useState<SavedQuote[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listQuotes()
      .then((data) => {
        if (!cancelled) setQuotes(data);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load your quotes. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative mx-auto -mt-20 max-w-6xl px-3 pb-16 sm:px-6 md:-mt-24">
      <div className="rounded-[1.25rem] bg-card px-5 py-6 shadow-[0_18px_40px_-24px_rgb(14_11_200/0.45)] sm:px-7 sm:py-8 md:max-w-xl md:ml-[4%]">
        <h2 className="text-xl font-semibold md:text-2xl">Ready for a price?</h2>
        <p className="mt-2 max-w-[36ch] text-sm text-muted-foreground">
          Start with the café questionnaire. A few answers price your quote; the rest help underwriting.
        </p>
        <Link
          href="/quote/new"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[1.05rem] font-semibold text-white shadow-[0_10px_22px_-10px_rgb(20_16_223/0.8)] transition hover:bg-brand/90 active:scale-[0.99]"
        >
          Start questionnaire
          <ArrowRight className="size-5" aria-hidden />
        </Link>
      </div>

      <div className="mt-14 sm:px-2 lg:mt-20 lg:ml-[7%] lg:w-[55%]">
        {error && <p className="text-sm text-destructive">{error}</p>}
        {quotes === null && !error && <LoadingSpinner label="Loading quotes…" />}
        {quotes !== null && <QuoteList quotes={quotes} />}
      </div>
    </div>
  );
}
