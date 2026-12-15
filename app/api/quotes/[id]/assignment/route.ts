import { z } from "zod";
import { currentAdmin } from "@/lib/admin-session";
import { assignReferral } from "@/repositories/quote.repository";
import { json, quoteId, quoteResponse, readJsonBody } from "../../response";

const assignment = z.strictObject({ agentId: z.uuid() });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentAdmin())) return json({ error: "Admin access required." }, 403);

  const { id } = await params;
  if (!quoteId.safeParse(id).success) return json({ error: "Referral not found." }, 404);
  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  const result = assignment.safeParse(body);
  if (!result.success) return json({ error: "Enter a valid agent ID." }, 400);
  const quote = await assignReferral(id, result.data.agentId);
  if (quote === "agent-not-found") return json({ error: "Agent not found." }, 404);
  return quoteResponse(quote, "Only a referral awaiting agent review can be assigned.");
}
