import { cn } from "@/lib/utils";
import { statusMeta, type StatusTone } from "@/lib/quote-data";
import type { QuoteStatus } from "@/types/quote";

const toneClass: Record<StatusTone, string> = {
  ready: "bg-teal-soft text-foreground",
  amber: "bg-promo-blush text-foreground",
  blue: "bg-brand-soft text-brand",
  grey: "bg-muted text-muted-foreground",
  success: "bg-teal-soft text-foreground",
};

export function StatusChip({
  status,
  className,
}: {
  status: QuoteStatus;
  className?: string;
}) {
  const meta = statusMeta[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        toneClass[meta.tone],
        className,
      )}
    >
      {meta.label}
    </span>
  );
}
