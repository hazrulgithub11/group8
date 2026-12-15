import { apiError, json, readJson, validationError } from "@/lib/api-response";
import { quoteInputSchema } from "@/schemas/quote.schema";
import { createCustomerQuote, listCustomerQuotes } from "@/services/quote.server";

export const runtime = "nodejs";

export async function GET() {
  return json({ quotes: await listCustomerQuotes() });
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (body === null) return apiError(400, "Send a JSON body");
  const parsed = quoteInputSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  return json({ quote: await createCustomerQuote(parsed.data) }, 201);
}
