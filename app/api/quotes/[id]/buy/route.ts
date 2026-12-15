import { recordPurchase } from "@/repositories/quote.repository";
import { customerSession } from "../../customer-session";
import { quoteId, quoteResponse } from "../../response";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { email } = await customerSession();
  const quote = email && quoteId.safeParse(id).success ? await recordPurchase(email, id) : null;
  return quoteResponse(quote, "This quote cannot be bought in its current status.");
}
