import { formatMoney } from "@/features/underwriter/format";
import { REFER_REASONS } from "@/services/pricing.service";
import type { PriceResult, QuoteInput } from "@/types/quote";

/** The customer's answers, marking the ones that caused the referral. */
export function AnswerList({
  input,
  result,
}: {
  input: QuoteInput;
  result: PriceResult;
}) {
  const has = (reason: string) => result.referReasons.includes(reason);
  const fireRisk = has(REFER_REASONS.fryerInWoodenBuilding);

  const answers = [
    {
      question: "Building type",
      answer: input.buildingType === "WOOD" ? "Wood" : "Concrete",
      flagged: fireRisk,
    },
    {
      question: "Kitchen has a fryer",
      answer: input.hasFryer ? "Yes" : "No",
      flagged: fireRisk,
    },
    {
      question: "Number of staff",
      answer: input.staffCount.toLocaleString("en-MY"),
      flagged: has(REFER_REASONS.staffOverLimit),
    },
    {
      question: "Yearly revenue",
      answer: formatMoney(input.annualRevenue),
      flagged: has(REFER_REASONS.revenueOverLimit),
    },
  ];

  return (
    <dl className="divide-y">
      {answers.map(({ question, answer, flagged }) => (
        <div
          key={question}
          className="grid grid-cols-2 items-baseline gap-x-4 py-3 first:pt-0 last:pb-0 sm:grid-cols-[13rem_1fr]"
        >
          <dt className="text-sm text-muted-foreground">{question}</dt>
          <dd className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-semibold tabular-nums">{answer}</span>
            {flagged ? (
              <span className="rounded-full bg-promo-blush px-2.5 py-0.5 text-xs font-semibold">
                Caused the referral
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
