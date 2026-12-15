import type { QuoteInput, SavedQuote } from "@/types/quote";

export type { SavedQuote } from "@/types/quote";

const quotesUrl = "/api/quotes";

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`Quote request failed (${response.status}).`);
  return response.json();
}

export async function createQuote(input: QuoteInput, cafeName?: string): Promise<SavedQuote> {
  return readJson(await fetch(quotesUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, cafeName: cafeName?.trim() || undefined }),
  }));
}

export async function getQuote(id: string): Promise<SavedQuote | null> {
  const response = await fetch(`${quotesUrl}/${encodeURIComponent(id)}`);
  return response.status === 404 ? null : readJson(response);
}

export async function listQuotes(): Promise<SavedQuote[]> {
  return readJson(await fetch(quotesUrl));
}

export async function buyQuote(id: string): Promise<SavedQuote> {
  return readJson(await fetch(`${quotesUrl}/${encodeURIComponent(id)}/buy`, { method: "POST" }));
}

export async function requestReview(id: string): Promise<SavedQuote> {
  return readJson(await fetch(`${quotesUrl}/${encodeURIComponent(id)}/review`, { method: "POST" }));
}

export function payablePrice(quote: SavedQuote): number {
  return quote.underwriterPrice ?? quote.price;
}
