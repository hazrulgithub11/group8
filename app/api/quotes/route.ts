import { z } from "zod";
import { currentAdmin } from "@/lib/admin-session";
import { findPendingReferrals, findQuotes } from "@/repositories/quote.repository";
import { quoteInputSchema } from "@/schemas/quote.schema";
import { saveQuote } from "@/services/quote.service";
import { customerSession } from "./customer-session";
import { json, readJsonBody } from "./response";

const storableQuoteInput = quoteInputSchema.extend({
  cafeName: z.string().trim().min(1).max(120).optional(),
}).refine(
  ({ annualRevenue }) =>
    annualRevenue <= 999_999_999_999.99 && Number(annualRevenue.toFixed(2)) === annualRevenue,
  { path: ["annualRevenue"], message: "Enter a valid amount with at most two decimal places." },
);

export async function GET(request: Request) {
  const status = new URL(request.url).searchParams.get("status");
  if (status !== null) {
    if (status !== "REFERRED") return json({ error: "The only supported status filter is REFERRED." }, 400);
    if (!(await currentAdmin())) return json({ error: "Admin access required." }, 403);
    return json(await findPendingReferrals());
  }

  const { email } = await customerSession();
  return json(email ? await findQuotes(email) : []);
}

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  const result = storableQuoteInput.safeParse(body);
  if (!result.success) {
    const issues = result.error.issues.map(({ path, message }) => ({ path, message }));
    return json({ error: "Check your quote details.", issues }, 400);
  }

  const { cafeName, ...input } = result.data;
  const session = await customerSession();
  return json(await saveQuote(session.email ?? session.start(), input, cafeName), 201);
}
