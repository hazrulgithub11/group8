import { apiError, json } from "@/lib/api-response";
import { getCustomerQuote } from "@/services/quote.server";

export const runtime = "nodejs";

/** GET /api/quotes/Q-1100: one of the customer's quotes. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const quote = await getCustomerQuote(id);
  return quote ? json({ quote }) : apiError(404, `Quote ${id} was not found`);
}
