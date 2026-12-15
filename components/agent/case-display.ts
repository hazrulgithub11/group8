import type { AgentCase } from "@/types/quote";

const dateFormat = new Intl.DateTimeFormat("en-MY", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kuala_Lumpur",
});

export function caseReference(id: string) {
  return id.slice(0, 8).toUpperCase();
}

export function clientLabel(quote: AgentCase) {
  return quote.client.email ?? `Guest ${caseReference(quote.client.id)}`;
}

export function formatCaseTime(value?: string | null) {
  return value ? dateFormat.format(new Date(value)) : "—";
}
