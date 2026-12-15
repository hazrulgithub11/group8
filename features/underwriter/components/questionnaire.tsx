import { formatMoney } from "@/features/underwriter/format";
import { REFER_REASONS } from "@/services/pricing.service";
import type { PriceResult, QuoteInput } from "@/types/quote";

/** The customer's answers, marking the ones that caused the referral. */
export function Questionnaire({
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
      label: "Building type",
      value: input.buildingType === "WOOD" ? "Wood" : "Concrete",
      flagged: fireRisk,
    },
    {
      label: "Staff count",
      value: input.staffCount.toLocaleString("en-MY"),
      flagged: has(REFER_REASONS.staffOverLimit),
    },
    {
      label: "Kitchen fryer",
      value: input.hasFryer ? "Yes" : "No",
      flagged: fireRisk,
    },
    {
      label: "Annual revenue",
      value: formatMoney(input.annualRevenue),
      flagged: has(REFER_REASONS.revenueOverLimit),
    },
  ];

  return (
    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4 text-sm">
      {answers.map(({ label, value, flagged }) => (
        <div key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 font-semibold">
            {value}
            {flagged ? (
              <span className="block text-xs font-medium text-brand">
                Caused the referral
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
