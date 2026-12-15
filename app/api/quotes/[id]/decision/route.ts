import { currentAdmin } from "@/lib/admin-session";
import { recordDecision } from "@/repositories/quote.repository";
import { reviewDecisionSchema } from "@/schemas/review.schema";
import { json, quoteId, quoteResponse, readJsonBody } from "../../response";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await currentAdmin();
  if (!admin) return json({ error: "Admin access required." }, 403);

  const { id } = await params;
  if (!quoteId.safeParse(id).success) return json({ error: "Referral not found." }, 404);

  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  const decision = reviewDecisionSchema.safeParse(body);
  if (!decision.success) {
    const issues = decision.error.issues.map(({ path, message }) => ({ path, message }));
    return json({ error: "Check the decision details.", issues }, 400);
  }

  const quote = await recordDecision(admin.id, id, decision.data);
  return quoteResponse(quote, "The referral must be forwarded and may only be decided once.");
}
