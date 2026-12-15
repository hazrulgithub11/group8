"use client";

import type { ChartItem } from "@/features/underwriter/dashboard";
import { cn } from "@/lib/utils";

type ChartProps<Id extends string> = {
  items: ChartItem<Id>[];
  /** Leave out onSelect for a chart that does not filter. */
  selected?: Id | null;
  onSelect?: (id: Id | null) => void;
};

const cases = (count: number) => `${count} ${count === 1 ? "case" : "cases"}`;

const barColor = (selected: string | null | undefined, id: string) =>
  selected && selected !== id ? "bg-brand/25" : "bg-brand";

const hit =
  "rounded-lg text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 enabled:hover:bg-panel";

/** Horizontal bars, for categories with long names. */
export function BarRows<Id extends string>({
  items,
  selected,
  onSelect,
}: ChartProps<Id>) {
  const max = Math.max(1, ...items.map((item) => item.count));
  return (
    <ul className="-mx-2 space-y-1">
      {items.map(({ id, label, count }) => (
        <li key={id}>
          <button
            type="button"
            disabled={!onSelect}
            aria-pressed={onSelect ? selected === id : undefined}
            aria-label={`${label}: ${cases(count)}`}
            onClick={() => onSelect?.(selected === id ? null : id)}
            className={cn("block w-full px-2 py-1.5", hit)}
          >
            <span className="flex justify-between gap-3 text-sm">
              <span>{label}</span>
              <span className="font-semibold tabular-nums">{count}</span>
            </span>
            <span className="mt-1.5 block h-2.5 rounded-r bg-panel">
              <span
                className={cn(
                  "block h-full rounded-r transition-[width] motion-reduce:transition-none",
                  barColor(selected, id),
                )}
                style={{ width: `${(count / max) * 100}%` }}
              />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Columns, for ordered bands such as time. */
export function Columns<Id extends string>({
  items,
  selected,
  onSelect,
}: ChartProps<Id>) {
  const max = Math.max(1, ...items.map((item) => item.count));
  return (
    <ul className="flex gap-1">
      {items.map(({ id, label, count }) => (
        <li key={id} className="min-w-0 flex-1">
          <button
            type="button"
            disabled={!onSelect}
            aria-pressed={onSelect ? selected === id : undefined}
            aria-label={`${label}: ${cases(count)}`}
            onClick={() => onSelect?.(selected === id ? null : id)}
            className={cn("block w-full px-1 pt-1 pb-1.5", hit)}
          >
            <span className="flex h-28 flex-col items-center justify-end border-b border-input">
              <span className="mb-1 text-sm font-semibold tabular-nums">
                {count}
              </span>
              <span
                className={cn(
                  "w-9 max-w-full rounded-t transition-[height] motion-reduce:transition-none",
                  barColor(selected, id),
                )}
                style={{ height: `${(count / max) * 75}%` }}
              />
            </span>
            <span className="mt-1.5 block text-center text-xs text-muted-foreground">
              {label}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
