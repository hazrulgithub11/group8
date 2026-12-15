import { formatMoney } from "@/features/underwriter/format";
import { cn } from "@/lib/utils";
import { getPriceBreakdown } from "@/services/pricing.service";
import type { PriceResult } from "@/types/quote";

/** "Why this price?": each risk picks up where the last one stopped. */
export function PriceSteps({ result }: { result: PriceResult }) {
  const { lines, total } = getPriceBreakdown(result);
  const steps = lines.map((line, index) => ({
    ...line,
    start: lines.slice(0, index).reduce((sum, item) => sum + item.amount, 0),
  }));
  const scale = Math.max(total, ...steps.map((s) => s.start + s.amount), 1);
  const percent = (amount: number) => `${(amount / scale) * 100}%`;

  return (
    <div>
      <ol className="space-y-3">
        {steps.map((step, index) => (
          <li
            key={step.label}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[13rem_1fr_5.5rem]"
          >
            <span className="text-sm">{step.label}</span>
            <span className="text-right text-sm font-semibold tabular-nums sm:order-last">
              {step.kind === "FACTOR" && step.amount >= 0 ? "+ " : ""}
              {formatMoney(step.amount)}
            </span>
            <span
              aria-hidden="true"
              className="relative col-span-2 h-5 overflow-hidden rounded-full bg-panel sm:col-span-1"
            >
              <span
                className={cn(
                  "price-step absolute inset-y-0",
                  step.kind === "BASE" ? "bg-brand" : "bg-aqua",
                )}
                style={{
                  left: percent(Math.min(step.start, step.start + step.amount)),
                  width: percent(Math.abs(step.amount)),
                  animationDelay: `${index * 140}ms`,
                }}
              />
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex items-baseline justify-between gap-4 border-t pt-4">
        <span className="font-semibold">Suggested yearly price</span>
        <span className="text-[1.75rem] leading-none font-bold tracking-tight whitespace-nowrap tabular-nums">
          {formatMoney(total)}
        </span>
      </div>
    </div>
  );
}
