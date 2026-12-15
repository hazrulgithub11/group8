"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { decideCase } from "@/features/underwriter/actions";
import { formatMoney } from "@/features/underwriter/format";
import { cn } from "@/lib/utils";
import { decisionSchema, type Decision } from "@/schemas/decision.schema";

type Choice = Decision["type"];

const CHOICES: { type: Choice; label: string; hint: string }[] = [
  {
    type: "APPROVE",
    label: "Accept",
    hint: "Offer cover at the suggested price",
  },
  {
    type: "COUNTER_OFFER",
    label: "Counter-offer",
    hint: "Offer cover at a different price",
  },
  { type: "DECLINE", label: "Decline", hint: "Do not offer cover" },
];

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
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset disabled={pending}>
        <legend className="text-lg font-semibold tracking-tight">
          Your decision
        </legend>
        <div className="mt-3 space-y-2">
          {CHOICES.map(({ type, label, hint }) => (
            <label
              key={type}
              className={cn(
                "flex cursor-pointer gap-3 rounded-md border px-3 py-2.5 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50",
                choice === type
                  ? "border-primary bg-accent"
                  : "hover:bg-accent",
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
                className="mt-1 size-4 shrink-0 accent-primary outline-none"
              />
              <span>
                <span className="block font-medium">{label}</span>
                <span className="block text-sm text-muted-foreground">
                  {hint}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {choice === "COUNTER_OFFER" ? (
        <div className="space-y-2">
          <Label htmlFor="price">Your yearly price (RM)</Label>
          <Input
            id="price"
            type="number"
            inputMode="decimal"
            min={1}
            step="0.01"
            value={price}
            disabled={pending}
            onChange={(event) => {
              setPrice(event.target.value);
              setError(null);
            }}
            aria-describedby="price-help"
            className="tabular-nums"
          />
          <p id="price-help" className="text-sm text-muted-foreground">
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
            className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm"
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
            size="lg"
            disabled={pending}
            className={cn(
              "w-full",
              choice === "DECLINE" &&
                "bg-destructive text-card hover:bg-destructive/90",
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
