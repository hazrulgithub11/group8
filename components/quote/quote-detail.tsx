"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { MessageSquareQuote, ShieldCheck } from "lucide-react";
import { formatRM } from "@/lib/quote-data";
import { buyQuote, payablePrice, requestReview, type SavedQuote } from "@/services/quoteService";
import { BackToHome } from "./back-to-home";
import { ConfirmSheet } from "./confirm-sheet";
import { PriceCard } from "./price-card";
import { PriceFactors } from "./price-factors";
import { Toast } from "./toast";

function UnderwriterNote({ note }: { note: string }) {
  return (
    <figure className="relative rounded-[1.1rem] rounded-tl-sm bg-card p-4 shadow-[0_14px_30px_-22px_rgb(14_11_200/0.5)]">
      <MessageSquareQuote
        aria-hidden
        className="absolute -top-3 -right-2 size-8 rotate-6 rounded-full bg-promo-cyan p-1.5 text-brand"
      />
      <blockquote className="text-[0.95rem] leading-relaxed">“{note}”</blockquote>
      <figcaption className="mt-2 text-xs text-muted-foreground">Underwriter note</figcaption>
    </figure>
  );
}

export function QuoteDetail({ initialQuote }: { initialQuote: SavedQuote }) {
  const [quote, setQuote] = useState(initialQuote);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [reviewError, setReviewError] = useState(false);

  const amount = payablePrice(quote);
  const closeToast = useCallback(() => setToastOpen(false), []);

  async function confirmBuy() {
    setConfirming(true);
    setBuyError(null);
    try {
      const updated = await buyQuote(quote.id);
      setQuote(updated);
      setConfirmOpen(false);
      setToastOpen(true);
    } catch {
      setBuyError("We could not complete the purchase. Please try again.");
    } finally {
      setConfirming(false);
    }
  }

  async function submitReview() {
    setRequesting(true);
    setReviewError(false);
    try {
      setQuote(await requestReview(quote.id));
    } catch {
      setReviewError(true);
    } finally {
      setRequesting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-3 pb-16 pt-6 sm:px-6">
      <BackToHome />

      <div className="mt-6 space-y-4">
        {quote.status === "BOUGHT" ? (
          <section className="rounded-[1.25rem] bg-card px-6 pt-8 pb-7 text-center shadow-[0_18px_40px_-24px_rgb(14_11_200/0.45)]">
            <span className="mx-auto grid size-16 -rotate-6 place-items-center rounded-full bg-teal-soft text-teal">
              <ShieldCheck className="size-8" strokeWidth={1.6} aria-hidden />
            </span>
            <h1 className="mt-4 text-2xl font-bold">You&apos;re covered</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Basic cover for a year at <strong className="text-foreground">{formatRM(amount)}</strong>.
              {quote.purchasedAt ? ` Purchased on ${quote.purchasedAt}.` : null}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">No payment was taken in this demo.</p>
            <p className="mt-4 text-xs text-muted-foreground">Ref {quote.reference ?? quote.id}</p>
          </section>
        ) : (
          <PriceCard
            price={amount}
            previousPrice={
              quote.status === "COUNTER_OFFERED" ? quote.price : undefined
            }
            status={quote.status}
            subtitle={
              quote.status === "REFERRED"
                ? "Indicative estimate"
                : quote.status === "COUNTER_OFFERED"
                  ? "New offer from underwriter"
                  : "Your price for Basic cover"
            }
          />
        )}

        {quote.status === "REFERRED" && (
          <div className="rounded-[1.1rem] bg-promo-blush/70 p-4">
            <p className="text-sm font-semibold">
              Your café needs a quick expert check. This price is an estimate.
            </p>
            {quote.referReasons.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm">
                {quote.referReasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {(quote.status === "APPROVED" ||
          quote.status === "COUNTER_OFFERED" ||
          quote.status === "DECLINED") &&
          quote.underwriterNote && <UnderwriterNote note={quote.underwriterNote} />}

        {quote.status === "DECLINED" && (
          <p className="text-sm text-muted-foreground">
            We&apos;re sorry we couldn&apos;t offer cover this time. You can start a fresh quote
            with different details.
          </p>
        )}

        {quote.status !== "BOUGHT" && <PriceFactors factors={quote.factors} />}

        {buyError && (
          <p role="alert" className="text-sm text-destructive">
            {buyError}
          </p>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          {quote.status === "REFERRED" && (
            quote.reviewRequestedAt ? (
              <p role="status" className="text-sm text-muted-foreground">Review requested.</p>
            ) : (
              <button
                type="button"
                disabled={requesting}
                onClick={submitReview}
                className="w-full rounded-full bg-brand py-3.5 font-semibold text-white disabled:opacity-50"
              >
                {requesting ? "Requesting…" : "Request review"}
              </button>
            )
          )}
          {reviewError && (
            <p role="alert" className="text-sm text-destructive">Could not request a review. Try again.</p>
          )}
          {(quote.status === "QUOTED" || quote.status === "APPROVED") && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="w-full rounded-full bg-brand py-3.5 text-[1.05rem] font-semibold text-white shadow-[0_10px_22px_-10px_rgb(20_16_223/0.8)] transition hover:bg-brand/90 active:scale-[0.99]"
            >
              Buy cover for {formatRM(amount)}
            </button>
          )}

          {quote.status === "COUNTER_OFFERED" && (
            <>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="w-full rounded-full bg-brand py-3.5 text-[1.05rem] font-semibold text-white shadow-[0_10px_22px_-10px_rgb(20_16_223/0.8)] transition hover:bg-brand/90 active:scale-[0.99]"
              >
                Buy at new price
              </button>
              <Link
                href="/"
                className="w-full rounded-full border-[1.5px] border-brand py-3 text-center font-semibold text-brand transition hover:bg-brand hover:text-white"
              >
                Back to home
              </Link>
            </>
          )}

          {quote.status === "DECLINED" && (
            <Link
              href="/quote/new"
              className="w-full rounded-full bg-foreground py-3.5 text-center text-[1.05rem] font-semibold text-white transition hover:bg-foreground/90"
            >
              Start a new quote
            </Link>
          )}
        </div>
      </div>

      <ConfirmSheet
        open={confirmOpen}
        price={amount}
        confirming={confirming}
        onConfirm={confirmBuy}
        onCancel={() => setConfirmOpen(false)}
      />
      <Toast message="Purchase recorded. You're covered." open={toastOpen} onClose={closeToast} />
    </div>
  );
}
