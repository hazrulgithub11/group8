"use client";

import { Flame, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ChoiceGrid,
  FieldError,
  Hint,
  MoneyField,
  MultiTick,
  QuestionLabel,
  TextField,
  YesNoToggle,
} from "./questionnaire-fields";
import {
  QUESTIONNAIRE_SECTIONS,
  type QuestionnaireDraft,
  type QuestionnaireErrors,
  type QuestionnaireSectionId,
} from "./questionnaire-types";

export {
  emptyDraft,
  draftToInput,
  isDraftValid,
  validateDraft,
  QUESTIONNAIRE_SECTIONS,
  type QuestionnaireDraft,
  type QuestionnaireErrors,
  type QuestionnaireSectionId,
} from "./questionnaire-types";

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

function SectionShell({
  title,
  blurb,
  children,
}: {
  title: string;
  blurb: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="relative rounded-[1.25rem] bg-card px-5 pt-7 pb-6 shadow-[0_18px_40px_-24px_rgb(14_11_200/0.45)] disabled:[&>*]:opacity-55 sm:px-7 md:pt-9">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold md:text-2xl">{title}</h2>
        <p className="text-xs text-muted-foreground">{blurb}</p>
      </div>
      <div className="mt-9 space-y-10">{children}</div>
    </fieldset>
  );
}

function BusinessSection({
  value,
  onChange,
  errors,
  showErrors,
}: {
  value: QuestionnaireDraft;
  onChange: (next: QuestionnaireDraft) => void;
  errors: QuestionnaireErrors;
  showErrors?: boolean;
}) {
  const set = <K extends keyof QuestionnaireDraft>(key: K, v: QuestionnaireDraft[K]) =>
    onChange({ ...value, [key]: v });
  const setStaff = (n: number) =>
    set("staffCount", Math.min(MAX_STAFF, Math.max(0, Math.round(n) || 0)));

  return (
    <SectionShell title="Business details" blurb="Who and what is insured">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="businessName"
          label="Business name"
          value={value.businessName}
          onChange={(v) => set("businessName", v)}
          placeholder="Mia's Corner Café"
          autoComplete="organization"
        />
        <TextField
          id="ssmNumber"
          label="SSM registration number"
          value={value.ssmNumber}
          onChange={(v) => set("ssmNumber", v)}
          placeholder="e.g. 202001234567"
        />
      </div>

      <div>
        <QuestionLabel n="A2">Premises address and postcode</QuestionLabel>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_7rem]">
          <input
            id="premisesAddress"
            value={value.premisesAddress}
            onChange={(e) => set("premisesAddress", e.target.value)}
            placeholder="Street, city"
            autoComplete="street-address"
            className="w-full rounded-[1.1rem] border-[1.5px] border-border bg-background px-4 py-3 text-[0.95rem] outline-none transition focus:border-brand"
          />
          <input
            id="postcode"
            value={value.postcode}
            onChange={(e) => set("postcode", e.target.value.replace(/\D/g, "").slice(0, 5))}
            placeholder="Postcode"
            inputMode="numeric"
            autoComplete="postal-code"
            className="w-full rounded-[1.1rem] border-[1.5px] border-border bg-background px-4 py-3 text-[0.95rem] outline-none transition focus:border-brand"
          />
        </div>
        <Hint>Flood-zone addresses may need an underwriter look.</Hint>
      </div>

      <div>
        <QuestionLabel n="A3">Type of business</QuestionLabel>
        <ChoiceGrid
          name="businessType"
          value={value.businessType}
          onChange={(v) => set("businessType", v)}
          columns={3}
          options={[
            { value: "CAFE", label: "Café", hint: "Usually accepted" },
            { value: "BAKERY", label: "Bakery", hint: "Usually accepted" },
            { value: "RESTAURANT", label: "Restaurant", hint: "May refer" },
            { value: "BAR", label: "Bar", hint: "Outside appetite" },
            { value: "FOOD_STALL", label: "Food stall", hint: "Tell us more" },
          ]}
        />
      </div>

      <div>
        <QuestionLabel n="A4">Years in operation</QuestionLabel>
        <ChoiceGrid
          name="yearsInOperation"
          value={value.yearsInOperation}
          onChange={(v) => set("yearsInOperation", v)}
          options={[
            { value: "NEW", label: "New", hint: "Just opening" },
            { value: "UNDER_2", label: "Under 2 years" },
            { value: "TWO_TO_5", label: "2 to 5 years" },
            { value: "OVER_5", label: "Over 5 years", hint: "Possible discount" },
          ]}
        />
      </div>

      <div className="flex flex-col gap-10 sm:flex-row sm:gap-6">
        <div className="sm:w-[55%]">
          <QuestionLabel
            n="A5"
            htmlFor="staffCount"
            engine
            errorId={showErrors ? "staffCount-error" : undefined}
          >
            Number of staff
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

        <div className="sm:mt-1 sm:flex-1">
          <QuestionLabel n="A7">Opening hours</QuestionLabel>
          <ChoiceGrid
            name="openingHours"
            value={value.openingHours}
            onChange={(v) => set("openingHours", v)}
            columns={3}
            options={[
              { value: "DAY_ONLY", label: "Day only" },
              { value: "UNTIL_MIDNIGHT", label: "Until midnight" },
              { value: "TWENTY_FOUR", label: "24 hours", hint: "Higher risk" },
            ]}
          />
        </div>
      </div>

      <div className="-mx-5 rounded-r-[1.1rem] bg-panel px-5 pt-6 pb-5 sm:-mx-7 sm:mr-10 sm:px-7">
        <QuestionLabel
          n="A6"
          htmlFor="annualRevenue"
          engine
          errorId={showErrors ? "annualRevenue-error" : undefined}
        >
          Yearly revenue (RM)
        </QuestionLabel>
        <MoneyField
          id="annualRevenue"
          value={value.annualRevenue}
          onChange={(v) => set("annualRevenue", v)}
          invalid={showErrors && Boolean(errors.annualRevenue)}
        />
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
    </SectionShell>
  );
}

function PremisesSection({
  value,
  onChange,
  errors,
  showErrors,
}: {
  value: QuestionnaireDraft;
  onChange: (next: QuestionnaireDraft) => void;
  errors: QuestionnaireErrors;
  showErrors?: boolean;
}) {
  const set = <K extends keyof QuestionnaireDraft>(key: K, v: QuestionnaireDraft[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <SectionShell title="Premises" blurb="Fire and property risk">
      <div>
        <QuestionLabel
          n="B1"
          engine
          errorId={showErrors ? "buildingConstruction-error" : undefined}
        >
          Building construction
        </QuestionLabel>
        <ChoiceGrid
          name="buildingConstruction"
          value={value.buildingConstruction}
          onChange={(v) => set("buildingConstruction", v)}
          columns={3}
          invalid={showErrors && Boolean(errors.buildingConstruction)}
          options={[
            { value: "CONCRETE", label: "Concrete or brick", hint: "Shoplot, mall unit" },
            { value: "WOOD", label: "Wood", hint: "+25% loading" },
            { value: "MIXED", label: "Mixed", hint: "Needs review" },
          ]}
        />
        {showErrors && (
          <FieldError id="buildingConstruction-error" message={errors.buildingConstruction} />
        )}
      </div>

      <div>
        <QuestionLabel n="B2">Roof material</QuestionLabel>
        <ChoiceGrid
          name="roofMaterial"
          value={value.roofMaterial}
          onChange={(v) => set("roofMaterial", v)}
          columns={3}
          options={[
            { value: "CONCRETE", label: "Concrete" },
            { value: "METAL", label: "Metal" },
            { value: "ATTAP", label: "Attap or thatch", hint: "Decline" },
          ]}
        />
      </div>

      <div>
        <QuestionLabel n="B3">Building age</QuestionLabel>
        <ChoiceGrid
          name="buildingAge"
          value={value.buildingAge}
          onChange={(v) => set("buildingAge", v)}
          columns={3}
          options={[
            { value: "UNDER_20", label: "Under 20 years" },
            { value: "TWENTY_TO_40", label: "20 to 40 years" },
            { value: "OVER_40", label: "Over 40 years", hint: "May refer" },
          ]}
        />
      </div>

      <div className="grid gap-10 sm:grid-cols-2">
        <div>
          <QuestionLabel n="B4">Do you own or rent?</QuestionLabel>
          <ChoiceGrid
            name="tenure"
            value={value.tenure}
            onChange={(v) => set("tenure", v)}
            options={[
              { value: "OWN", label: "Own", hint: "Building + contents" },
              { value: "RENT", label: "Rent", hint: "Contents only" },
            ]}
          />
        </div>
        <div>
          <QuestionLabel n="B5">Location type</QuestionLabel>
          <ChoiceGrid
            name="locationType"
            value={value.locationType}
            onChange={(v) => set("locationType", v)}
            options={[
              { value: "STANDALONE", label: "Standalone" },
              { value: "SHOPLOT", label: "Shoplot" },
              { value: "MALL", label: "Mall", hint: "Possible discount" },
              { value: "FOOD_COURT", label: "Food court" },
            ]}
          />
        </div>
      </div>

      <div>
        <QuestionLabel n="B6">What is next door?</QuestionLabel>
        <ChoiceGrid
          name="neighbour"
          value={value.neighbour}
          onChange={(v) => set("neighbour", v)}
          columns={3}
          options={[
            { value: "SHOPS", label: "Shops" },
            { value: "HOMES", label: "Homes" },
            { value: "HAZARDOUS", label: "Workshop or petrol", hint: "May refer" },
          ]}
        />
      </div>

      <div>
        <QuestionLabel n="B7">Has the premises flooded in the last 5 years?</QuestionLabel>
        <YesNoToggle
          label="Flooded in last 5 years"
          value={value.floodedLast5Years}
          onChange={(v) => set("floodedLast5Years", v)}
        />
      </div>
    </SectionShell>
  );
}

function KitchenSection({
  value,
  onChange,
}: {
  value: QuestionnaireDraft;
  onChange: (next: QuestionnaireDraft) => void;
}) {
  const set = <K extends keyof QuestionnaireDraft>(key: K, v: QuestionnaireDraft[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <SectionShell title="Kitchen and cooking" blurb="Main fire hazard">
      <div>
        <QuestionLabel n="C1" engine>
          Does the kitchen have a deep fryer?
        </QuestionLabel>
        <button
          type="button"
          role="switch"
          aria-checked={value.hasFryer}
          aria-label="Kitchen has a fryer"
          onClick={() =>
            onChange({
              ...value,
              hasFryer: !value.hasFryer,
              fryerCount: !value.hasFryer ? Math.max(1, value.fryerCount) : 0,
            })
          }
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
          <span className="flex-1 text-[0.95rem] font-semibold">{value.hasFryer ? "Yes" : "No"}</span>
          <span className="text-xs text-muted-foreground">Tap to change</span>
        </button>
      </div>

      {value.hasFryer && (
        <div>
          <QuestionLabel n="C2" htmlFor="fryerCount">
            Number of deep fryers
          </QuestionLabel>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              aria-label="Fewer fryers"
              onClick={() => set("fryerCount", Math.max(1, value.fryerCount - 1))}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-panel text-brand transition hover:bg-brand-soft active:scale-95"
            >
              <Minus className="size-5" />
            </button>
            <input
              id="fryerCount"
              type="number"
              inputMode="numeric"
              min={1}
              max={20}
              value={value.fryerCount || ""}
              onChange={(e) =>
                set("fryerCount", Math.min(20, Math.max(0, Math.round(Number(e.target.value)) || 0)))
              }
              className="w-full min-w-0 [appearance:textfield] bg-transparent text-center text-[2rem] font-bold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="More fryers"
              onClick={() => set("fryerCount", Math.min(20, value.fryerCount + 1))}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white transition active:scale-95"
            >
              <Plus className="size-5" />
            </button>
          </div>
          <Hint>More than 2 fryers may need underwriter review.</Hint>
        </div>
      )}

      <div>
        <QuestionLabel n="C3">Cooking fuel</QuestionLabel>
        <ChoiceGrid
          name="cookingFuel"
          value={value.cookingFuel}
          onChange={(v) => set("cookingFuel", v)}
          columns={3}
          options={[
            { value: "ELECTRIC", label: "Electric" },
            { value: "PIPED_GAS", label: "Piped gas" },
            { value: "LPG", label: "LPG tanks", hint: "Higher risk on site" },
          ]}
        />
      </div>

      <div>
        <QuestionLabel n="C4">Open-flame cooking (wok burner, charcoal grill)?</QuestionLabel>
        <YesNoToggle
          label="Open-flame cooking"
          value={value.openFlameCooking}
          onChange={(v) => set("openFlameCooking", v)}
        />
      </div>

      <div>
        <QuestionLabel n="C5">How often is the kitchen hood and duct cleaned?</QuestionLabel>
        <ChoiceGrid
          name="hoodCleanFrequency"
          value={value.hoodCleanFrequency}
          onChange={(v) => set("hoodCleanFrequency", v)}
          options={[
            { value: "MONTHLY", label: "Monthly" },
            { value: "QUARTERLY", label: "Quarterly" },
            { value: "YEARLY", label: "Yearly", hint: "May refer" },
            { value: "NEVER", label: "Never", hint: "May refer" },
          ]}
        />
      </div>
    </SectionShell>
  );
}

function SafetySection({
  value,
  onChange,
}: {
  value: QuestionnaireDraft;
  onChange: (next: QuestionnaireDraft) => void;
}) {
  const set = <K extends keyof QuestionnaireDraft>(key: K, v: QuestionnaireDraft[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <SectionShell title="Fire safety and security" blurb="What reduces risk">
      <div>
        <QuestionLabel n="D1">Fire extinguishers serviced in the last 12 months?</QuestionLabel>
        <YesNoToggle
          label="Extinguishers serviced"
          value={value.extinguishersServiced}
          onChange={(v) => set("extinguishersServiced", v)}
        />
      </div>

      <div className="grid gap-10 sm:grid-cols-2">
        <div>
          <QuestionLabel n="D2">Kitchen fire suppression over the hood?</QuestionLabel>
          <YesNoToggle
            label="Kitchen suppression"
            value={value.kitchenSuppression}
            onChange={(v) => set("kitchenSuppression", v)}
          />
        </div>
        <div>
          <QuestionLabel n="D3">Smoke detectors or fire alarm?</QuestionLabel>
          <YesNoToggle
            label="Smoke detectors"
            value={value.smokeDetectors}
            onChange={(v) => set("smokeDetectors", v)}
          />
        </div>
      </div>

      <div className="grid gap-10 sm:grid-cols-2">
        <div>
          <QuestionLabel n="D4">Sprinklers?</QuestionLabel>
          <YesNoToggle
            label="Sprinklers"
            value={value.sprinklers}
            onChange={(v) => set("sprinklers", v)}
          />
        </div>
        <div>
          <QuestionLabel n="D5">Valid Bomba fire certificate (FC)?</QuestionLabel>
          <ChoiceGrid
            name="bombaCertificate"
            value={value.bombaCertificate}
            onChange={(v) => set("bombaCertificate", v)}
            columns={3}
            options={[
              { value: "YES", label: "Yes" },
              { value: "NO", label: "No", hint: "May refer" },
              { value: "NOT_REQUIRED", label: "Not required" },
            ]}
          />
        </div>
      </div>

      <div>
        <QuestionLabel n="D6">Security: tick all that apply</QuestionLabel>
        <MultiTick
          label="Security features"
          values={value.security}
          onChange={(v) => set("security", v)}
          options={[
            { value: "CCTV", label: "CCTV" },
            { value: "ALARM", label: "Alarm" },
            { value: "GRILLES", label: "Grilles" },
          ]}
        />
      </div>
    </SectionShell>
  );
}

function CoverSection({
  value,
  onChange,
  errors,
  showErrors,
}: {
  value: QuestionnaireDraft;
  onChange: (next: QuestionnaireDraft) => void;
  errors: QuestionnaireErrors;
  showErrors?: boolean;
}) {
  const set = <K extends keyof QuestionnaireDraft>(key: K, v: QuestionnaireDraft[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <SectionShell title="Claims and cover" blurb="What the policy pays">
      <div>
        <QuestionLabel n="E1">Insurance claims in the last 3 years</QuestionLabel>
        <ChoiceGrid
          name="claimsCount"
          value={value.claimsCount}
          onChange={(v) => set("claimsCount", v)}
          columns={3}
          options={[
            { value: "ZERO", label: "None" },
            { value: "ONE", label: "1 claim", hint: "Loading" },
            { value: "TWO_OR_MORE", label: "2 or more", hint: "May refer" },
          ]}
        />
        {value.claimsCount && value.claimsCount !== "ZERO" && (
          <textarea
            id="claimsDetails"
            value={value.claimsDetails}
            onChange={(e) => set("claimsDetails", e.target.value)}
            placeholder="Briefly describe the claim(s)"
            rows={3}
            className="mt-3 w-full rounded-[1.1rem] border-[1.5px] border-border bg-background px-4 py-3 text-[0.95rem] outline-none transition focus:border-brand"
          />
        )}
      </div>

      <div>
        <QuestionLabel n="E2">Has an insurer ever declined or cancelled your policy?</QuestionLabel>
        <YesNoToggle
          label="Declined or cancelled"
          value={value.declinedOrCancelled}
          onChange={(v) => set("declinedOrCancelled", v)}
        />
        {value.declinedOrCancelled && (
          <textarea
            id="declinedReason"
            value={value.declinedReason}
            onChange={(e) => set("declinedReason", e.target.value)}
            placeholder="Reason"
            rows={2}
            className="mt-3 w-full rounded-[1.1rem] border-[1.5px] border-border bg-background px-4 py-3 text-[0.95rem] outline-none transition focus:border-brand"
          />
        )}
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <QuestionLabel n="E3" htmlFor="renovationValue">
            Value of renovation, furniture and equipment
          </QuestionLabel>
          <MoneyField
            id="renovationValue"
            value={value.renovationValue}
            onChange={(v) => set("renovationValue", v)}
          />
        </div>
        <div>
          <QuestionLabel n="E4" htmlFor="stockValue">
            Value of stock
          </QuestionLabel>
          <MoneyField
            id="stockValue"
            value={value.stockValue}
            onChange={(v) => set("stockValue", v)}
          />
        </div>
      </div>

      <div>
        <QuestionLabel n="E5">Cover needed</QuestionLabel>
        <MultiTick
          label="Cover needed"
          values={value.coverNeeded}
          onChange={(v) => set("coverNeeded", v)}
          options={[
            { value: "FIRE", label: "Fire" },
            { value: "BURGLARY", label: "Burglary" },
            { value: "PUBLIC_LIABILITY", label: "Public liability" },
            { value: "BUSINESS_INTERRUPTION", label: "Business interruption" },
          ]}
        />
      </div>

      <div>
        <QuestionLabel n="E6">Cover level</QuestionLabel>
        <ChoiceGrid
          name="coverLevel"
          value={value.coverLevel}
          onChange={(v) => set("coverLevel", v)}
          options={[
            { value: "BASIC", label: "Basic", hint: "Starter cover" },
            { value: "PREMIUM", label: "Premium", hint: "1.5 × Basic" },
          ]}
        />
      </div>

      <div
        className={cn(
          "rounded-[1.1rem] border-[1.5px] px-4 py-4",
          showErrors && errors.declarationAccepted ? "border-destructive/50 bg-promo-blush/40" : "border-border bg-panel",
        )}
      >
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={value.declarationAccepted}
            onChange={(e) => set("declarationAccepted", e.target.checked)}
            className="mt-1 size-4 accent-[var(--accent-primary)]"
            aria-invalid={showErrors && Boolean(errors.declarationAccepted)}
            aria-describedby={showErrors ? "declaration-error" : undefined}
          />
          <span>
            <span className="block text-[0.95rem] font-semibold">
              E7 · I declare these answers are true and complete
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              False answers can void a claim. Required before you get a quote.
            </span>
          </span>
        </label>
        {showErrors && <FieldError id="declaration-error" message={errors.declarationAccepted} />}
      </div>
    </SectionShell>
  );
}

export function Questionnaire({
  value,
  onChange,
  errors = {},
  disabled,
  showErrors,
  section,
}: {
  value: QuestionnaireDraft;
  onChange: (next: QuestionnaireDraft) => void;
  errors?: QuestionnaireErrors;
  disabled?: boolean;
  showErrors?: boolean;
  section: QuestionnaireSectionId;
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0 border-0 p-0">
      {section === "A" && (
        <BusinessSection value={value} onChange={onChange} errors={errors} showErrors={showErrors} />
      )}
      {section === "B" && (
        <PremisesSection value={value} onChange={onChange} errors={errors} showErrors={showErrors} />
      )}
      {section === "C" && <KitchenSection value={value} onChange={onChange} />}
      {section === "D" && <SafetySection value={value} onChange={onChange} />}
      {section === "E" && (
        <CoverSection value={value} onChange={onChange} errors={errors} showErrors={showErrors} />
      )}
    </fieldset>
  );
}

export function QuestionnaireStepper({
  section,
  onSelect,
  showErrors,
  errors,
}: {
  section: QuestionnaireSectionId;
  onSelect: (id: QuestionnaireSectionId) => void;
  showErrors?: boolean;
  errors: QuestionnaireErrors;
}) {
  const currentIndex = QUESTIONNAIRE_SECTIONS.findIndex((s) => s.id === section);

  return (
    <nav aria-label="Questionnaire sections" className="scrollbar-none -mx-1 overflow-x-auto px-1">
      <ol className="flex min-w-max items-center gap-1.5">
        {QUESTIONNAIRE_SECTIONS.map((s, i) => {
          const active = s.id === section;
          const done = i < currentIndex;
          const engineIssue =
            showErrors &&
            ((s.id === "A" && (errors.staffCount || errors.annualRevenue)) ||
              (s.id === "B" && errors.buildingConstruction) ||
              (s.id === "E" && errors.declarationAccepted));

          return (
            <li key={s.id} className="flex items-center gap-1.5">
              {i > 0 && (
                <span aria-hidden className="mx-0.5 h-px w-3 bg-border sm:w-5" />
              )}
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition sm:text-sm",
                  active && "bg-brand text-white shadow-[0_6px_14px_-8px_rgb(20_16_223/0.75)]",
                  !active && done && "bg-brand-soft text-brand",
                  !active && !done && "bg-muted text-muted-foreground hover:bg-brand-soft hover:text-brand",
                  engineIssue && !active && "ring-2 ring-destructive/40",
                )}
              >
                <span className="opacity-70">{s.id}</span> {s.label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
