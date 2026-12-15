"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createQuote } from "@/services/quoteService";
import { BackToHome } from "./back-to-home";
import {
  Questionnaire,
  draftToInput,
  emptyDraft,
  isDraftValid,
  validateDraft,
  type QuestionnaireDraft,
} from "./questionnaire";

export function NewQuoteForm() {
  const router = useRouter();
  const [draft, setDraft] = useState<QuestionnaireDraft>(emptyDraft);
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const errors = validateDraft(draft);
  const valid = isDraftValid(draft);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowErrors(true);
    if (!isDraftValid(draft)) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const quote = await createQuote(draftToInput(draft));
      router.push(`/quote/${quote.id}`);
    } catch {
      setSubmitError("Something went wrong creating your quote. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-xl px-3 pb-16 pt-6 sm:px-6" noValidate>
      <BackToHome />
      <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">New quote</h1>
      <p className="mt-2 text-sm text-muted-foreground">Tell us about your café. We will price it next.</p>

      <div className="mt-8">
        <Questionnaire
          value={draft}
          onChange={setDraft}
          errors={errors}
          showErrors={showErrors}
          disabled={submitting}
        />
      </div>

      {submitError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={!valid || submitting}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-[1.05rem] font-semibold text-white shadow-[0_10px_22px_-10px_rgb(20_16_223/0.8)] transition hover:bg-brand/90 enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 className="size-5 animate-spin" aria-hidden />
            Getting your quote…
          </>
        ) : (
          "Get quote"
        )}
      </button>
    </form>
  );
}
