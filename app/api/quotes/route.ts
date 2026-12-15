import { apiError, json, readJson, validationError } from "@/lib/api-response";
import { quoteInputSchema } from "@/schemas/quote.schema";
import {
  createCustomerQuote,
  listCustomerQuotes,
} from "@/services/quote.server";

export const runtime = "nodejs";

/** GET /api/quotes: the customer's quotes, newest first. */
export async function GET() {
  return json({ quotes: await listCustomerQuotes() });
}

/** POST /api/quotes: price questionnaire answers and save the quote. */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (body === null) return apiError(400, "Send a JSON body");

  const parsed = quoteInputSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  return json({ quote: await createCustomerQuote(parsed.data) }, 201);
}
