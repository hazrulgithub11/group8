import { currentStaff } from "@/lib/admin-session";
import { listAssignedReferrals } from "@/repositories/quote.repository";
import { json } from "@/app/api/quotes/response";

export async function GET() {
  const agent = await currentStaff("AGENT");
  if (!agent) return json({ error: "Agent access required." }, 403);
  return json(await listAssignedReferrals(agent.id));
}
