import { z } from "zod";
import { currentStaff, signInStaff, signOutStaff } from "@/lib/admin-session";
import { json, readJsonBody } from "@/app/api/quotes/response";

const credentials = z.object({
  email: z.string().trim().max(254).pipe(z.email()),
  password: z.string().min(1).max(1024),
});

export async function GET() {
  return json({ agent: await currentStaff("AGENT") });
}

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  const result = credentials.safeParse(body);
  if (!result.success) return json({ error: "Enter an email and password." }, 400);

  const status = await signInStaff("AGENT", result.data.email, result.data.password);
  if (status === "disabled") return json({ error: "Agent sign-in needs local configuration." }, 503);
  if (status === "invalid") return json({ error: "Invalid agent credentials." }, 401);
  return json({ status: "signed-in" });
}

export async function DELETE() {
  await signOutStaff("AGENT");
  return json({ status: "signed-out" });
}
