import type { QuoteCase } from "@/features/underwriter/types";
import type { QuoteInput, QuoteStatus } from "@/types/quote";

const MINUTE = 60_000;

const plural = (count: number, unit: string) =>
  `${count} ${unit}${count === 1 ? "" : "s"}`;

/** Server time for pages that show how long a case has waited. */
export const getNow = () => Date.now();

export function formatMoney(amount: number): string {
  return `RM ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kuala_Lumpur",
  });
}

export function formatWaiting(since: string, now: number = Date.now()): string {
  const minutes = Math.max(
    0,
    Math.floor((now - new Date(since).getTime()) / MINUTE),
  );
  if (minutes < 1) return "Under a minute";
  if (minutes < 60) return plural(minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return plural(hours, "hour");
  const rest = hours % 24;
  const days = plural(Math.floor(hours / 24), "day");
  return rest ? `${days} ${plural(rest, "hour")}` : days;
}

export function describeBusiness(input: QuoteInput): string {
  return [
    input.buildingType === "WOOD" ? "Wooden building" : "Concrete building",
    input.hasFryer ? "fryer" : "no fryer",
    `${input.staffCount} staff`,
  ].join(", ");
}

export const STATUS_LABELS: Record<QuoteStatus, string> = {
  QUOTED: "Quoted automatically",
  REFERRED: "Waiting for decision",
  APPROVED: "Accepted",
  COUNTER_OFFERED: "Counter-offer sent",
  DECLINED: "Declined",
  BOUGHT: "Bought",
};

export const byLongestWait = (a: QuoteCase, b: QuoteCase) =>
  a.createdAt.localeCompare(b.createdAt);
