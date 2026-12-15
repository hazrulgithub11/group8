import type { RiskLevel } from "@/features/underwriter/types";
import { cn } from "@/lib/utils";

/** Risk level as words plus a two-step meter, so it never relies on colour. */
export function RiskLabel({ level }: { level: RiskLevel }) {
  const high = level === "HIGH";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-foreground",
        high ? "bg-promo-blush" : "bg-brand-soft",
      )}
    >
      <span
        className={cn(
          "flex items-end gap-0.5",
          high ? "text-destructive" : "text-brand",
        )}
        aria-hidden="true"
      >
        <span className="h-1.5 w-1 rounded-full bg-current" />
        <span
          className={cn(
            "h-3 w-1 rounded-full bg-current",
            !high && "opacity-25",
          )}
        />
      </span>
      {high ? "High risk" : "Medium risk"}
    </span>
  );
}
