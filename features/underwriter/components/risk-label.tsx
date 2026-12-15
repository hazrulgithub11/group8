import type { RiskLevel } from "@/features/underwriter/types";
import { cn } from "@/lib/utils";

export function RiskLabel({ level }: { level: RiskLevel }) {
  const high = level === "HIGH";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        high ? "bg-promo-blush text-foreground" : "bg-brand-soft text-brand",
      )}
    >
      {high ? "High risk" : "Medium risk"}
    </span>
  );
}
