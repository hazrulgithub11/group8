import { z } from "zod";
import { currentStaff } from "@/lib/admin-session";
import { forwardReferral } from "@/repositories/quote.repository";
import { json, quoteId, quoteResponse, readJsonBody } from "@/app/api/quotes/response";

const handoff = z.strictObject({ note: z.string().trim().min(1).max(2000) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const agent = await currentStaff("AGENT");
  if (!agent) return json({ error: "Agent access required." }, 403);
  const { id } = await params;
  if (!quoteId.safeParse(id).success) return json({ error: "Assigned case not found." }, 404);
  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  const result = handoff.safeParse(body);
  if (!result.success) return json({ error: "Enter a forwarding note of 1 to 2,000 characters." }, 400);
  const quote = await forwardReferral(agent.id, id, result.data.note);
  return quoteResponse(quote, "This case has already been forwarded.");
}
