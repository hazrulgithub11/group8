"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { createQuote } from "@/services/quoteService";
import { BackToHome } from "./back-to-home";
import {
  Questionnaire,
  QuestionnaireStepper,
  draftToInput,
  emptyDraft,
  isDraftValid,
  validateDraft,
  QUESTIONNAIRE_SECTIONS,
  type QuestionnaireDraft,
  type QuestionnaireSectionId,
} from "./questionnaire";

export function NewQuoteForm() {
  const router = useRouter();
  const [draft, setDraft] = useState<QuestionnaireDraft>(emptyDraft);
  const [section, setSection] = useState<QuestionnaireSectionId>("A");
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const errors = validateDraft(draft);
  const valid = isDraftValid(draft);
  const sectionIndex = QUESTIONNAIRE_SECTIONS.findIndex((s) => s.id === section);
  const isFirst = sectionIndex === 0;
  const isLast = sectionIndex === QUESTIONNAIRE_SECTIONS.length - 1;
  const progress = ((sectionIndex + 1) / QUESTIONNAIRE_SECTIONS.length) * 100;

  function goNext() {
    const next = QUESTIONNAIRE_SECTIONS[sectionIndex + 1];
    if (!next) return;
    setSection(next.id);
  }

  function goBack() {
    const prev = QUESTIONNAIRE_SECTIONS[sectionIndex - 1];
    if (!prev) return;
    setSection(prev.id);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowErrors(true);
    if (!isDraftValid(draft)) {
      if (errors.staffCount || errors.annualRevenue) setSection("A");
      else if (errors.buildingConstruction) setSection("B");
      else if (errors.declarationAccepted) setSection("E");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const quote = await createQuote(draftToInput(draft), draft.businessName);
      router.push(`/quote/${quote.id}`);
    } catch {
      setSubmitError("Something went wrong creating your quote. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-xl px-3 pb-28 pt-6 sm:px-6" noValidate>
      <BackToHome />
      <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">Café questionnaire</h1>
      <p className="mt-2 max-w-[42ch] text-sm text-muted-foreground">
        Answer a few underwriter-style questions. The ones marked{" "}
        <span className="font-semibold text-brand">Prices quote</span> set your instant price —
        then get your quote.
      </p>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>
            Step {sectionIndex + 1} of {QUESTIONNAIRE_SECTIONS.length}
          </span>
          <span className="font-semibold text-brand">
            {QUESTIONNAIRE_SECTIONS[sectionIndex]?.title}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-4">
          <QuestionnaireStepper
            section={section}
            onSelect={setSection}
            showErrors={showErrors}
            errors={errors}
          />
        </div>
      </div>

      <div className="mt-6">
        <Questionnaire
          value={draft}
          onChange={setDraft}
          errors={errors}
          showErrors={showErrors}
          disabled={submitting}
          section={section}
        />
      </div>

      {submitError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {submitError}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border/80 bg-card/95 px-3 py-3 backdrop-blur-md sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <div className="mx-auto flex max-w-xl gap-2 sm:gap-3">
          <button
            type="button"
            onClick={goBack}
            disabled={isFirst || submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-border bg-card px-4 py-3.5 text-sm font-semibold transition hover:border-brand/40 enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={goNext}
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-[1.05rem] font-semibold text-white shadow-[0_10px_22px_-10px_rgb(20_16_223/0.8)] transition hover:bg-brand/90 enabled:active:scale-[0.99]"
            >
              Continue
              <ArrowRight className="size-5" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!valid || submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-[1.05rem] font-semibold text-white shadow-[0_10px_22px_-10px_rgb(20_16_223/0.8)] transition hover:bg-brand/90 enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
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
          )}
        </div>
      </div>
    </form>
  );
}
