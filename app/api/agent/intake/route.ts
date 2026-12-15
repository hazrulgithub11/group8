import { currentAdmin } from "@/lib/admin-session";
import { listAgentIntake } from "@/repositories/quote.repository";
import { json } from "@/app/api/quotes/response";

export async function GET() {
  if (!(await currentAdmin())) return json({ error: "Admin access required." }, 403);
  return json(await listAgentIntake());
}
