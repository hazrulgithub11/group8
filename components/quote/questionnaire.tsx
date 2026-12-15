"use client";

import { BrickWall, Flame, Minus, Plus, TreePine, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BuildingType, QuoteInput } from "@/types/quote";

export type QuestionnaireDraft = {
  buildingType: BuildingType | null;
  staffCount: number;
  hasFryer: boolean;
  annualRevenue: number;
};

export type QuestionnaireErrors = {
  buildingType?: string;
  staffCount?: string;
  annualRevenue?: string;
};

export const emptyDraft: QuestionnaireDraft = {
  buildingType: null,
  staffCount: 0,
  hasFryer: false,
  annualRevenue: 0,
};

export function validateDraft(draft: QuestionnaireDraft): QuestionnaireErrors {
  const errors: QuestionnaireErrors = {};
  if (draft.buildingType == null) {
    errors.buildingType = "Please choose concrete or wood.";
  }
  if (!Number.isFinite(draft.staffCount) || draft.staffCount < 1) {
    errors.staffCount = "Enter at least 1 staff member.";
  }
  if (!Number.isFinite(draft.annualRevenue) || draft.annualRevenue <= 0) {
    errors.annualRevenue = "Enter a yearly revenue above RM 0.";
  }
  return errors;
}

export function isDraftValid(draft: QuestionnaireDraft): boolean {
  return Object.keys(validateDraft(draft)).length === 0;
}

export function draftToInput(draft: QuestionnaireDraft): QuoteInput {
  if (draft.buildingType == null) {
    throw new Error("Building type is required");
  }
  return {
    buildingType: draft.buildingType,
    staffCount: draft.staffCount,
    hasFryer: draft.hasFryer,
    annualRevenue: draft.annualRevenue,
  };
}

const buildingOptions: { value: BuildingType; label: string; hint: string; icon: LucideIcon }[] = [
  { value: "CONCRETE", label: "Concrete", hint: "Shoplot, mall unit", icon: BrickWall },
  { value: "WOOD", label: "Wood", hint: "Timber shophouse", icon: TreePine },
];

const revenuePresets = [150_000, 500_000, 1_200_000];
const MAX_STAFF = 500;

function staffBand(count: number) {
  if (count <= 0) return "Add your team size";
  if (count > 15) return "Large team";
  if (count > 5) return "Growing team";
  return "Small team";
}

function shortRM(value: number) {
  return value >= 1_000_000 ? `RM ${value / 1_000_000}M` : `RM ${value / 1000}k`;
}

function QuestionLabel({
  n,
  children,
  htmlFor,
  errorId,
}: {
  n: string;
  children: React.ReactNode;
  htmlFor?: string;
  errorId?: string;
}) {
  const Tag = htmlFor ? "label" : "p";
  return (
    <div className="relative pl-12">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-3 left-0 text-[2.4rem] leading-none font-bold tracking-tighter text-brand/25 select-none"
      >
        {n}
      </span>
      <Tag
        htmlFor={htmlFor}
        className="relative block text-[1.05rem] font-semibold"
        {...(errorId ? { "aria-describedby": errorId } : {})}
      >
        {children}
      </Tag>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm text-destructive">
      {message}
    </p>
  );
}

export function Questionnaire({
  value,
  onChange,
  errors = {},
  disabled,
  showErrors,
}: {
  value: QuestionnaireDraft;
  onChange: (next: QuestionnaireDraft) => void;
  errors?: QuestionnaireErrors;
  disabled?: boolean;
  showErrors?: boolean;
}) {
  const set = <K extends keyof QuestionnaireDraft>(key: K, v: QuestionnaireDraft[K]) =>
    onChange({ ...value, [key]: v });
  const setStaff = (n: number) =>
    set("staffCount", Math.min(MAX_STAFF, Math.max(0, Math.round(n) || 0)));

  return (
    <fieldset
      disabled={disabled}
      className="relative rounded-[1.25rem] bg-card px-5 pt-7 pb-6 shadow-[0_18px_40px_-24px_rgb(14_11_200/0.45)] disabled:[&>*]:opacity-55 sm:px-7 md:pt-9"
    >
      <legend className="sr-only">About your café</legend>

      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold md:text-2xl">About your café</h2>
        <p className="text-xs text-muted-foreground">Takes under a minute</p>
      </div>

      <div className="mt-9">
        <QuestionLabel n="01" errorId={showErrors ? "buildingType-error" : undefined}>
          What is the building made of?
        </QuestionLabel>
        <div role="radiogroup" aria-label="Building type" className="mt-4 flex gap-3">
          {buildingOptions.map(({ value: option, label, hint, icon: Icon }, i) => {
            const selected = value.buildingType === option;
            return (
              <label
                key={option}
                className={cn(
                  "group relative flex min-h-[7.5rem] flex-1 cursor-pointer flex-col justify-between rounded-[1.1rem] border-[1.5px] p-3.5 transition has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40 sm:p-4",
                  i === 0 ? "-rotate-[0.6deg]" : "mt-2 rotate-[0.8deg]",
                  selected
                    ? "border-brand bg-brand text-white shadow-[0_10px_22px_-12px_rgb(20_16_223/0.8)]"
                    : "border-border bg-background hover:border-brand/40",
                  showErrors && errors.buildingType && !selected && "border-destructive/50",
                )}
              >
                <input
                  type="radio"
                  name="buildingType"
                  value={option}
                  checked={selected}
                  onChange={() => set("buildingType", option)}
                  className="sr-only"
                />
                <Icon className={cn("size-7", selected ? "text-white" : "text-brand")} strokeWidth={1.5} />
                <span>
                  <span className="block text-[0.95rem] leading-tight font-semibold">{label}</span>
                  <span
                    className={cn("mt-0.5 block text-xs", selected ? "text-white/75" : "text-muted-foreground")}
                  >
                    {hint}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        {showErrors && <FieldError id="buildingType-error" message={errors.buildingType} />}
      </div>

      <div className="mt-10 flex flex-col gap-10 sm:flex-row sm:gap-6">
        <div className="sm:w-[55%]">
          <QuestionLabel n="02" htmlFor="staffCount" errorId={showErrors ? "staffCount-error" : undefined}>
            How many staff work there?
          </QuestionLabel>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              aria-label="Fewer staff"
              onClick={() => setStaff(value.staffCount - 1)}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-panel text-brand transition hover:bg-brand-soft active:scale-95"
            >
              <Minus className="size-5" />
            </button>
            <input
              id="staffCount"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_STAFF}
              aria-invalid={showErrors && Boolean(errors.staffCount)}
              value={value.staffCount || ""}
              onChange={(e) => setStaff(Number(e.target.value))}
              placeholder="0"
              className="w-full min-w-0 [appearance:textfield] bg-transparent text-center text-[2rem] font-bold tabular-nums outline-none placeholder:text-muted-foreground/40 [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="More staff"
              onClick={() => setStaff(value.staffCount + 1)}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_6px_14px_-6px_rgb(20_16_223/0.7)] transition active:scale-95"
            >
              <Plus className="size-5" />
            </button>
          </div>
          <p className="mt-1 text-center text-xs text-muted-foreground">{staffBand(value.staffCount)}</p>
          {showErrors && <FieldError id="staffCount-error" message={errors.staffCount} />}
        </div>

        <div className="sm:mt-6 sm:flex-1">
          <QuestionLabel n="03">Is there a fryer in the kitchen?</QuestionLabel>
          <button
            type="button"
            role="switch"
            aria-checked={value.hasFryer}
            aria-label="Kitchen has a fryer"
            onClick={() => set("hasFryer", !value.hasFryer)}
            className={cn(
              "mt-4 flex w-full items-center gap-3 rounded-full p-1.5 pr-4 text-left transition",
              value.hasFryer ? "bg-promo-blush" : "bg-muted",
            )}
          >
            <span
              className={cn(
                "grid size-10 place-items-center rounded-full transition",
                value.hasFryer ? "bg-destructive text-white" : "bg-card text-muted-foreground",
              )}
            >
              <Flame className="size-5" />
            </span>
            <span className="flex-1 text-[0.95rem] font-semibold">
              {value.hasFryer ? "Yes" : "No"}
            </span>
            <span className="text-xs text-muted-foreground">Tap to change</span>
          </button>
        </div>
      </div>

      <div className="-mx-5 mt-10 rounded-r-[1.1rem] bg-panel px-5 pt-6 pb-5 sm:-mx-7 sm:mr-10 sm:px-7">
        <QuestionLabel n="04" htmlFor="annualRevenue" errorId={showErrors ? "annualRevenue-error" : undefined}>
          Yearly revenue (RM)
        </QuestionLabel>
        <div
          className={cn(
            "mt-4 flex items-baseline gap-2 border-b-[1.5px] pb-1 focus-within:border-brand",
            showErrors && errors.annualRevenue ? "border-destructive" : "border-brand/30",
          )}
        >
          <span className="text-lg font-semibold text-muted-foreground">RM</span>
          <input
            id="annualRevenue"
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={showErrors && Boolean(errors.annualRevenue)}
            value={value.annualRevenue ? value.annualRevenue.toLocaleString("en-MY") : ""}
            onChange={(e) => set("annualRevenue", Number(e.target.value.replace(/\D/g, "").slice(0, 10)))}
            placeholder="0"
            className="w-full min-w-0 bg-transparent text-[1.9rem] font-bold tabular-nums outline-none"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {revenuePresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => set("annualRevenue", preset)}
              className={cn(
                "rounded-full px-3 py-1 text-sm font-semibold transition",
                value.annualRevenue === preset ? "bg-brand text-white" : "bg-card text-brand hover:bg-brand-soft",
              )}
            >
              {shortRM(preset)}
            </button>
          ))}
        </div>
        {showErrors && <FieldError id="annualRevenue-error" message={errors.annualRevenue} />}
      </div>
    </fieldset>
  );
}
