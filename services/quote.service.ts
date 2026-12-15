import "server-only";

import { insertQuote } from "@/repositories/quote.repository";
import { priceQuote } from "@/services/pricing.service";
import type { QuoteInput } from "@/types/quote";

export function saveQuote(email: string, input: QuoteInput, cafeName?: string) {
  return insertQuote(email, input, priceQuote(input), cafeName);
}
