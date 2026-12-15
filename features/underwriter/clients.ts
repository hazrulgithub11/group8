import type { QuoteCase } from "@/features/underwriter/types";

export type Client = {
  id: string;
  name: string;
  /** Newest first, so there is always a latest case. */
  cases: [QuoteCase, ...QuoteCase[]];
};

/** Groups cases by client, in name order. */
export function groupByClient(cases: QuoteCase[]): Client[] {
  const clients = new Map<string, Client>();
  const newestFirst = [...cases].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );

  for (const quote of newestFirst) {
    const client = clients.get(quote.clientId);
    if (client) client.cases.push(quote);
    else {
      clients.set(quote.clientId, {
        id: quote.clientId,
        name: quote.businessName,
        cases: [quote],
      });
    }
  }

  return [...clients.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function searchClients(clients: Client[], search: string): Client[] {
  const term = search.trim().toLowerCase();
  if (!term) return clients;
  return clients.filter(
    ({ name, cases }) =>
      name.toLowerCase().includes(term) ||
      cases.some(({ reference }) => reference.toLowerCase().includes(term)),
  );
}
