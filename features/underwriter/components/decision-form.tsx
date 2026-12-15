"use client";

import { Ban, Check, HandCoins, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { decideCase } from "@/features/underwriter/actions";
import { formatMoney } from "@/features/underwriter/format";
import { cn } from "@/lib/utils";
import { decisionSchema, type Decision } from "@/schemas/decision.schema";

type Choice = Decision["type"];

const CHOICES: {
  type: Choice;
  label: string;
  hint: string;
  icon: LucideIcon;
}[] = [
  {
    type: "APPROVE",
    label: "Accept",
    hint: "Offer cover at the suggested price",
    icon: Check,
  },
  {
    type: "COUNTER_OFFER",
    label: "Counter-offer",
    hint: "Offer cover at a different price",
    icon: HandCoins,
  },
  { type: "DECLINE", label: "Decline", hint: "Do not offer cover", icon: Ban },
];

/** One-tap increases on the suggested price. */
const INCREASES = [10, 20, 30];

function comparePrice(price: number, suggested: number): string {
  const change = price - suggested;
  if (change === 0) return "Same as the suggested price";
  const percent = Math.round((Math.abs(change) / suggested) * 100);
  const direction = change > 0 ? "above" : "below";
  return `${formatMoney(Math.abs(change))} (${percent}%) ${direction} the suggested price`;
}

export function DecisionForm({
  caseId,
  suggestedPrice,
}: {
  caseId: string;
  suggestedPrice: number;
}) {
  const router = useRouter();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const offered = price.trim() === "" ? Number.NaN : Number(price);
  const validOffer = Number.isFinite(offered) && offered > 0;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const decision =
      choice === "COUNTER_OFFER"
        ? { type: choice, price: offered, note }
        : choice === "DECLINE"
          ? { type: choice, note }
          : { type: choice };

    const parsed = decisionSchema.safeParse(decision);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your decision.");
      return;
    }

    setError(null);
    startTransition(async () => {
      try {
        const result = await decideCase(caseId, decision);
        if (result.error) setError(result.error);
        else router.push(`/underwriter/decided?case=${caseId}`);
      } catch {
        setError(
          "The decision was not saved. Check your connection and try again.",
        );
      }
    });
  }

  const submitLabel = {
    APPROVE: `Accept at ${formatMoney(suggestedPrice)}`,
    COUNTER_OFFER: validOffer
      ? `Send counter-offer of ${formatMoney(offered)}`
      : "Send counter-offer",
    DECLINE: "Decline this case",
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 border-t pt-4">
      <fieldset disabled={pending}>
        <legend className="text-sm font-semibold">Your decision</legend>
        <div className="mt-3 grid gap-2 xl:grid-cols-3">
          {CHOICES.map(({ type, label, hint, icon: Icon }) => (
            <label
              key={type}
              className={cn(
                "relative flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 transition has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50",
                choice === type
                  ? "border-brand bg-brand text-white"
                  : "hover:bg-panel",
              )}
            >
              <input
                type="radio"
                name="decision"
                value={type}
                checked={choice === type}
                onChange={() => {
                  setChoice(type);
                  setError(null);
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-md bg-brand-soft text-brand"
              >
                <Icon className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{label}</span>
                <span
                  className={cn(
                    "block text-xs",
                    choice === type ? "text-white/80" : "text-muted-foreground",
                  )}
                >
                  {hint}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {choice === "COUNTER_OFFER" ? (
        <div className="rounded-lg bg-panel p-3">
          <Label htmlFor="price">Your annual premium (RM)</Label>
          <div className="mt-2 flex items-baseline gap-2 border-b-[1.5px] border-brand/30 pb-1 focus-within:border-brand">
            <span
              aria-hidden="true"
              className="text-lg font-semibold text-muted-foreground"
            >
              RM
            </span>
            <input
              id="price"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={price}
              disabled={pending}
              onChange={(event) => {
                setPrice(
                  event.target.value.replace(/[^\d.]/g, "").slice(0, 10),
                );
                setError(null);
              }}
              aria-describedby="price-help"
              className="w-full min-w-0 bg-transparent text-2xl font-semibold tabular-nums outline-none"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {INCREASES.map((percent) => {
              const value = String(
                Math.round(suggestedPrice * (100 + percent)) / 100,
              );
              return (
                <button
                  key={percent}
                  type="button"
                  disabled={pending}
                  aria-label={`Set price ${percent}% above suggested`}
                  aria-pressed={price === value}
                  onClick={() => {
                    setPrice(value);
                    setError(null);
                  }}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-sm font-medium transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    price === value
                      ? "bg-brand text-white"
                      : "bg-card text-brand hover:bg-brand-soft",
                  )}
                >
                  +{percent}%
                </button>
              );
            })}
          </div>
          <p id="price-help" className="mt-3 text-sm text-muted-foreground">
            {validOffer
              ? comparePrice(offered, suggestedPrice)
              : `Suggested price is ${formatMoney(suggestedPrice)}`}
          </p>
        </div>
      ) : null}

      {choice === "COUNTER_OFFER" || choice === "DECLINE" ? (
        <div className="space-y-2">
          <Label htmlFor="note">
            {choice === "DECLINE"
              ? "Reason for declining"
              : "Note on the price"}
          </Label>
          <textarea
            id="note"
            rows={4}
            maxLength={500}
            value={note}
            disabled={pending}
            onChange={(event) => {
              setNote(event.target.value);
              setError(null);
            }}
            aria-describedby="note-help"
            className="w-full resize-y rounded-lg border border-input bg-card px-3 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm"
          />
          <p id="note-help" className="text-sm text-muted-foreground">
            The customer will see this.
          </p>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}

      {choice ? (
        <div className="space-y-2">
          <Button
            type="submit"
            disabled={pending}
            className={cn(
              "w-full rounded-lg",
              choice === "DECLINE" &&
                "bg-destructive text-white hover:bg-destructive/90",
            )}
          >
            {pending ? "Saving…" : submitLabel[choice]}
          </Button>
          <p className="text-sm text-muted-foreground">
            You can&apos;t change a decision after sending it.
          </p>
        </div>
      ) : null}
    </form>
  );
}
