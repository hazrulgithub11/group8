"use client";

import {
  ChartNoAxesColumn,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Search,
  X,
} from "lucide-react";
import { useState } from "react";

import { CaseTable } from "@/features/underwriter/components/case-table";
import { BarRows, Columns } from "@/features/underwriter/components/charts";
import { Panel, StatStrip } from "@/features/underwriter/components/panel";
import {
  countByReason,
  countByWait,
  filterCases,
  NO_FILTERS,
  sortCases,
  type CaseFilters,
  type CaseSort,
  type ChartItem,
} from "@/features/underwriter/dashboard";
import { formatMoney, formatWaiting } from "@/features/underwriter/format";
import type { QuoteCase, RiskLevel } from "@/features/underwriter/types";
import { cn } from "@/lib/utils";
import { getRiskLevel } from "@/services/decision.service";

const RISKS: { value: RiskLevel | null; label: string }[] = [
  { value: null, label: "All risks" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
];

const control =
  "h-9 rounded-lg border bg-card text-sm focus-visible:outline-2 focus-visible:outline-ring";

/** Every chart and control filters the figures, the other charts and the table. */
export function Dashboard({
  waiting,
  decisions,
  now,
}: {
  waiting: QuoteCase[];
  decisions: ChartItem[];
  /** Server time, so the first browser render matches. */
  now: number;
}) {
  const [filters, setFilters] = useState<CaseFilters>(NO_FILTERS);
  const [sort, setSort] = useState<CaseSort>("wait");
  const update = (change: Partial<CaseFilters>) =>
    setFilters((current) => ({ ...current, ...change }));

  const shown = sortCases(filterCases(waiting, filters, now), sort);
  const filtered =
    Boolean(filters.search.trim()) ||
    filters.risk !== null ||
    filters.reason !== null ||
    filters.wait !== null;
  const oldest = sortCases(shown, "wait")[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-64">
          <span className="sr-only">Search by business or case number</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Search business or case"
            className={cn(control, "w-full pr-3 pl-9")}
          />
        </label>
        <div
          role="group"
          aria-label="Risk"
          className="flex h-9 rounded-lg border bg-card p-0.5"
        >
          {RISKS.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={filters.risk === value}
              onClick={() => update({ risk: value })}
              className={cn(
                "rounded-md px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                filters.risk === value
                  ? "bg-brand font-medium text-white"
                  : "hover:bg-panel",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {filtered ? (
          <button
            type="button"
            onClick={() => setFilters(NO_FILTERS)}
            className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-brand outline-none hover:bg-brand-soft focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <X className="size-4" aria-hidden="true" />
            Clear filters
          </button>
        ) : null}
      </div>

      <StatStrip
        stats={[
          { label: "Cases waiting", value: shown.length },
          {
            label: "High risk",
            value: shown.filter((q) => getRiskLevel(q.result) === "HIGH")
              .length,
          },
          {
            label: "Longest wait",
            value: oldest ? formatWaiting(oldest.createdAt, now) : "None",
          },
          {
            label: "Total indicative premium",
            value: formatMoney(shown.reduce((t, q) => t + q.result.price, 0)),
          },
        ]}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Panel title="Why cases were referred" icon={ChartNoAxesColumn}>
          <div className="p-4">
            <BarRows
              items={countByReason(
                filterCases(waiting, { ...filters, reason: null }, now),
              )}
              selected={filters.reason}
              onSelect={(reason) => update({ reason })}
            />
          </div>
        </Panel>
        <Panel title="How long cases have waited" icon={Clock}>
          <div className="p-4">
            <Columns
              items={countByWait(
                filterCases(waiting, { ...filters, wait: null }, now),
                now,
              )}
              selected={filters.wait}
              onSelect={(wait) => update({ wait })}
            />
          </div>
        </Panel>
        <Panel
          title="All decisions so far"
          icon={ClipboardCheck}
          className="md:col-span-2 xl:col-span-1"
        >
          <div className="p-4">
            <BarRows items={decisions} />
          </div>
        </Panel>
      </div>

      <Panel
        icon={ClipboardList}
        title={
          filtered
            ? `${shown.length} of ${waiting.length} waiting cases`
            : "Waiting cases"
        }
        action={
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Sort by
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as CaseSort)}
              className={cn(control, "px-2 text-foreground")}
            >
              <option value="wait">Longest wait</option>
              <option value="risk">Highest risk</option>
              <option value="price">Highest price</option>
            </select>
          </label>
        }
      >
        {shown.length > 0 ? (
          <CaseTable cases={shown} view="waiting" now={now} />
        ) : (
          <div className="py-12 text-center">
            <p className="font-medium">
              {filtered ? "No cases match these filters" : "You're up to date"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {filtered
                ? "Clear a filter to see more cases."
                : "New cases appear here when the pricing rules refer them."}
            </p>
          </div>
        )}
      </Panel>
    </div>
  );
}
