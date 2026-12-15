import type { QuoteInput, SavedQuote } from "@/types/quote";

export type { SavedQuote } from "@/types/quote";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function createQuote(
  input: QuoteInput,
  cafeName?: string,
): Promise<SavedQuote> {
  return (await request<{ quote: SavedQuote }>("/api/quotes", {
    method: "POST",
    body: JSON.stringify({
      ...input,
      cafeName: cafeName?.trim() || undefined,
    }),
  })).quote;
}

export async function getQuote(id: string): Promise<SavedQuote | null> {
  const response = await fetch(`/api/quotes/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load quote ${id}`);
  return (await response.json() as { quote: SavedQuote }).quote;
}

export async function listQuotes(): Promise<SavedQuote[]> {
  return (await request<{ quotes: SavedQuote[] }>("/api/quotes")).quotes;
}

export async function buyQuote(id: string): Promise<SavedQuote> {
  return (await request<{ quote: SavedQuote }>(
    `/api/quotes/${encodeURIComponent(id)}/buy`,
    { method: "POST" },
  )).quote;
}

export async function requestReview(id: string): Promise<SavedQuote> {
  return (await request<{ quote: SavedQuote }>(
    `/api/quotes/${encodeURIComponent(id)}/review`,
    { method: "POST" },
  )).quote;
}

export function payablePrice(quote: SavedQuote): number {
  return quote.underwriterPrice ?? quote.price;
}
