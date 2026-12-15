"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoadingSpinner } from "@/components/feedback/loading-spinner";
import { getQuote, type SavedQuote } from "@/services/quoteService";
import { QuoteDetail } from "./quote-detail";

export function QuoteDetailLoader({ id }: { id: string }) {
  const [quote, setQuote] = useState<SavedQuote | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getQuote(id)
      .then((data) => {
        if (!cancelled) setQuote(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (failed) {
    return <p role="alert" className="mx-auto max-w-md px-4 py-16 text-center">Could not load this quote. Refresh to try again.</p>;
  }

  if (quote === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4">
        <LoadingSpinner label="Loading quote…" />
      </div>
    );
  }

  if (quote === null) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Quote not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn&apos;t find quote {id}. It may have been removed.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return <QuoteDetail initialQuote={quote} />;
}
