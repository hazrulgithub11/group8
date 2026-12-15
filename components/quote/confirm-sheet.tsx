"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { formatRM } from "@/lib/quote-data";

export function ConfirmSheet({
  open,
  price,
  confirming,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  price: number;
  confirming?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirming) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, confirming, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Dismiss"
        className="absolute inset-0 bg-foreground/40 backdrop-blur-[2px]"
        onClick={confirming ? undefined : onCancel}
        disabled={confirming}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-buy-title"
        className="relative z-10 w-full max-w-md rounded-t-[1.5rem] bg-card px-6 pt-5 pb-8 shadow-[0_24px_50px_-20px_rgb(0_0_0/0.45)] sm:rounded-[1.25rem] sm:pb-6"
      >
        <div aria-hidden className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden" />
        <h2 id="confirm-buy-title" className="text-xl font-bold">
          Buy cover for {formatRM(price)} / year?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This demo only records the purchase. No payment will be taken.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirming}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand py-3.5 font-semibold text-white transition hover:bg-brand/90 disabled:opacity-60"
          >
            {confirming ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Buying…
              </>
            ) : (
              "Confirm purchase"
            )}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={confirming}
            className="flex-1 rounded-full border-[1.5px] border-border py-3.5 font-semibold transition hover:bg-muted disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
