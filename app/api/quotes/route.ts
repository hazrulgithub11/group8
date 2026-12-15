import { z } from "zod";
import { apiError, json, readJson, validationError } from "@/lib/api-response";
import { currentAdmin } from "@/lib/admin-session";
import { findPendingReferrals } from "@/repositories/quote.repository";
import { quoteInputSchema } from "@/schemas/quote.schema";
import {
  createCustomerQuote,
  listCustomerQuotes,
} from "@/services/quote.server";

export const runtime = "nodejs";

const storableQuoteInput = quoteInputSchema.extend({
  cafeName: z.string().trim().min(1).max(120).optional(),
}).refine(
  ({ annualRevenue }) =>
    annualRevenue <= 999_999_999_999.99 &&
    Number(annualRevenue.toFixed(2)) === annualRevenue,
  {
    path: ["annualRevenue"],
    message: "Enter a valid amount with at most two decimal places.",
  },
);

export async function GET(request?: Request) {
  const status = request
    ? new URL(request.url).searchParams.get("status")
    : null;

  if (status !== null) {
    if (status !== "REFERRED") {
      return json({ error: "The only supported status filter is REFERRED." }, 400);
    }
    if (!(await currentAdmin())) {
      return json({ error: "Admin access required." }, 403);
    }
    return json(await findPendingReferrals());
  }

  return json({ quotes: await listCustomerQuotes() });
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (body === null) return apiError(400, "Send a JSON body");

  const parsed = storableQuoteInput.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const { cafeName, ...input } = parsed.data;
  const quote = cafeName
    ? await createCustomerQuote(input, cafeName)
    : await createCustomerQuote(input);

  return json({ quote }, 201);
}
