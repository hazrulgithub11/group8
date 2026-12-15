import { markReviewRequested } from "@/repositories/quote.repository";
import { customerSession } from "../../customer-session";
import { quoteResponse } from "../../response";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { email } = await customerSession();
  const quote = email ? await markReviewRequested(email, id) : null;
  return quoteResponse(quote, "This quote does not need review.");
}
