import type { QuoteStatus } from "@/types/quote";

export const customer = {
  name: "Mia",
  initials: "MI",
  cafeName: "Neighbourhood Café",
};

export type StatusTone = "ready" | "amber" | "blue" | "grey" | "success";

export const statusMeta: Record<
  QuoteStatus,
  { label: string; tone: StatusTone }
> = {
  QUOTED: { label: "Ready to buy", tone: "ready" },
  REFERRED: { label: "With underwriter", tone: "amber" },
  APPROVED: { label: "Approved", tone: "ready" },
  COUNTER_OFFERED: { label: "New price offered", tone: "blue" },
  DECLINED: { label: "Declined", tone: "grey" },
  BOUGHT: { label: "Covered", tone: "success" },
};

export function formatRM(value: number, decimals = 0) {
  return `RM ${value.toLocaleString("en-MY", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
