import { currentStaff } from "@/lib/admin-session";
import { findAssignedReferral } from "@/repositories/quote.repository";
import { json, quoteId } from "@/app/api/quotes/response";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const agent = await currentStaff("AGENT");
  if (!agent) return json({ error: "Agent access required." }, 403);
  const { id } = await params;
  const quote = quoteId.safeParse(id).success ? await findAssignedReferral(agent.id, id) : null;
  return quote ? json(quote) : json({ error: "Assigned case not found." }, 404);
}
