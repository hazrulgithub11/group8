import { currentStaff } from "@/lib/admin-session";
import { listAssignedReferrals } from "@/repositories/quote.repository";
import { json } from "@/app/api/quotes/response";

export async function GET(request: Request) {
  const agent = await currentStaff("AGENT");
  if (!agent) return json({ error: "Agent access required." }, 403);
  const view = new URL(request.url).searchParams.get("view");
  if (view !== null && view !== "outgoing") return json({ error: "Unknown agent case view." }, 400);
  return json(await listAssignedReferrals(agent.id, view === "outgoing"));
}
