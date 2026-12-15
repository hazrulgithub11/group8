import { registerCustomer } from "@/lib/customer-auth";
import { registerCustomerSchema } from "@/schemas/customer-auth.schema";
import { json, readJsonBody } from "../../quotes/response";

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  const credentials = registerCustomerSchema.safeParse(body);
  if (!credentials.success) {
    return json({ error: "Enter a valid email and a password of 15 to 128 characters." }, 400);
  }
  const user = await registerCustomer(credentials.data.email, credentials.data.password);
  if (!user) return json({ error: "An account already uses this email." }, 409);
  return json({ user }, 201);
}
