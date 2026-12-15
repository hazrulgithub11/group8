import type { QuoteInput, QuoteStatus } from "@/types/quote";

export type SavedQuote = {
  id: string;
  cafeName: string;
  createdAt: string;
  purchasedAt?: string;
  input: QuoteInput;
  status: QuoteStatus;
  price: number;
  underwriterPrice?: number;
  underwriterNote?: string;
  factors: { label: string; amount: number }[];
  referReasons: string[];
};

/**
 * Browser-side client for the quote API. The screens call these functions;
 * the data lives in PostgreSQL behind /api/quotes.
 */
type QuoteResponse = { quote: SavedQuote };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error ?? `Request failed with status ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function createQuote(input: QuoteInput): Promise<SavedQuote> {
  const { quote } = await request<QuoteResponse>("/api/quotes", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return quote;
}

export async function getQuote(id: string): Promise<SavedQuote | null> {
  const res = await fetch(`/api/quotes/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Could not load quote ${id}`);
  return ((await res.json()) as QuoteResponse).quote;
}

export async function listQuotes(): Promise<SavedQuote[]> {
  const { quotes } = await request<{ quotes: SavedQuote[] }>("/api/quotes");
  return quotes;
}

export async function buyQuote(id: string): Promise<SavedQuote> {
  const { quote } = await request<QuoteResponse>(
    `/api/quotes/${encodeURIComponent(id)}/buy`,
    { method: "POST" },
  );
  return quote;
}

/** Payable yearly amount for Buy flows. */
export function payablePrice(quote: SavedQuote): number {
  return quote.underwriterPrice ?? quote.price;
}
