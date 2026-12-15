import { apiError, json } from "@/lib/api-response";
import {
  buyCustomerQuote,
  QuoteNotBuyableError,
  QuoteNotFoundError,
} from "@/services/quote.server";

export const runtime = "nodejs";

/** POST /api/quotes/Q-1100/buy: record the purchase (no real payment). */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    return json({ quote: await buyCustomerQuote(id) });
  } catch (error) {
    if (error instanceof QuoteNotFoundError)
      return apiError(404, error.message);
    if (error instanceof QuoteNotBuyableError)
      return apiError(409, error.message);
    throw error;
  }
}
