import { cn } from "@/lib/utils";
import { formatRM } from "@/lib/quote-data";
import type { QuoteStatus } from "@/types/quote";
import { StatusChip } from "./status-chip";

export function PriceCard({
  price,
  previousPrice,
  status,
  subtitle,
  className,
}: {
  price: number;
  previousPrice?: number;
  status: QuoteStatus;
  subtitle?: string;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "relative rounded-[1.25rem] bg-card px-6 pt-8 pb-6 shadow-[0_18px_40px_-24px_rgb(14_11_200/0.45)]",
        className,
      )}
    >
      <StatusChip status={status} className="absolute top-4 right-4" />
      {subtitle && <p className="pr-28 text-sm text-muted-foreground">{subtitle}</p>}
      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {previousPrice != null && previousPrice !== price && (
          <span className="text-lg text-muted-foreground line-through tabular-nums">
            {formatRM(previousPrice)}
          </span>
        )}
        <p className="text-[2.75rem] leading-none font-bold tracking-tight tabular-nums">
          {formatRM(price)}
          <span className="ml-1.5 text-sm font-normal text-muted-foreground">/ year</span>
        </p>
      </div>
    </section>
  );
}
