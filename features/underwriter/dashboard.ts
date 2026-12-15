import type { QuoteCase, RiskLevel } from "@/features/underwriter/types";
import { getRiskLevel } from "@/services/decision.service";
import { REFER_REASONS } from "@/services/pricing.service";

const HOUR = 3_600_000;

export const WAIT_BANDS = [
  { id: "under-6h", label: "Under 6 hours", from: 0, to: 6 },
  { id: "6-24h", label: "6 to 24 hours", from: 6, to: 24 },
  { id: "1-2d", label: "1 to 2 days", from: 24, to: 48 },
  { id: "over-2d", label: "Over 2 days", from: 48, to: Infinity },
] as const;

export type WaitBand = (typeof WAIT_BANDS)[number]["id"];

export type CaseFilters = {
  search: string;
  risk: RiskLevel | null;
  reason: string | null;
  wait: WaitBand | null;
};

export const NO_FILTERS: CaseFilters = {
  search: "",
  risk: null,
  reason: null,
  wait: null,
};

export type CaseSort = "wait" | "risk" | "price";

export function getWaitBand(createdAt: string, now: number): WaitBand {
  const hours = Math.max(0, (now - new Date(createdAt).getTime()) / HOUR);
  const band = WAIT_BANDS.find(({ from, to }) => hours >= from && hours < to);
  return band?.id ?? "over-2d";
}

export function filterCases(
  cases: QuoteCase[],
  filters: CaseFilters,
  now: number,
): QuoteCase[] {
  const search = filters.search.trim().toLowerCase();
  return cases.filter(
    (quote) =>
      (!search ||
        quote.businessName.toLowerCase().includes(search) ||
        quote.reference.toLowerCase().includes(search)) &&
      (!filters.risk || getRiskLevel(quote.result) === filters.risk) &&
      (!filters.reason || quote.result.referReasons.includes(filters.reason)) &&
      (!filters.wait || getWaitBand(quote.createdAt, now) === filters.wait),
  );
}

/** Ties always fall back to the longest wait. */
export function sortCases(cases: QuoteCase[], sort: CaseSort): QuoteCase[] {
  const score = (quote: QuoteCase) =>
    sort === "risk"
      ? quote.result.referReasons.length
      : sort === "price"
        ? quote.result.price
        : 0;
  return [...cases].sort(
    (a, b) => score(b) - score(a) || a.createdAt.localeCompare(b.createdAt),
  );
}

export type ChartItem<Id extends string = string> = {
  id: Id;
  label: string;
  count: number;
};

export function countByReason(cases: QuoteCase[]): ChartItem[] {
  return Object.values(REFER_REASONS).map((reason) => ({
    id: reason,
    label: reason,
    count: cases.filter((quote) => quote.result.referReasons.includes(reason))
      .length,
  }));
}

export function countByWait(
  cases: QuoteCase[],
  now: number,
): ChartItem<WaitBand>[] {
  return WAIT_BANDS.map(({ id, label }) => ({
    id,
    label,
    count: cases.filter((quote) => getWaitBand(quote.createdAt, now) === id)
      .length,
  }));
}
