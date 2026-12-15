import { currentAdmin } from "@/lib/admin-session";
import { findQuote, findReferral } from "@/repositories/quote.repository";
import { customerSession } from "../customer-session";
import { json, quoteId } from "../response";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const validId = quoteId.safeParse(id).success;
  const view = new URL(request.url).searchParams.get("view");
  if (view !== null) {
    if (view !== "underwriter") return json({ error: "Unknown quote view." }, 400);
    if (!(await currentAdmin())) return json({ error: "Admin access required." }, 403);
    const quote = validId ? await findReferral(id) : null;
    return quote ? json(quote) : json({ error: "Referral not found." }, 404);
  }

  const { email } = await customerSession();
  const quote = email && validId ? await findQuote(email, id) : null;
  return quote ? json(quote) : json({ error: "Quote not found." }, 404);
}
