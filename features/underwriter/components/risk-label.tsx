import type { RiskLevel } from "@/features/underwriter/types";
import { cn } from "@/lib/utils";

/** Risk level as words plus a two-step meter, so it never relies on colour. */
export function RiskLabel({ level }: { level: RiskLevel }) {
  const high = level === "HIGH";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap",
        high ? "text-destructive" : "text-(--risk)",
      )}
    >
      <span className="flex items-end gap-0.5" aria-hidden="true">
        <span className="h-2 w-1 rounded-[1px] bg-current" />
        <span
          className={cn(
            "h-3.5 w-1 rounded-[1px] bg-current",
            !high && "opacity-25",
          )}
        />
      </span>
      {high ? "High" : "Medium"}
    </span>
  );
}
