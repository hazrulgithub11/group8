import { signInCustomer } from "@/lib/customer-auth";
import { loginCustomerSchema } from "@/schemas/customer-auth.schema";
import { json, readJsonBody } from "../../quotes/response";

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  const credentials = loginCustomerSchema.safeParse(body);
  if (!credentials.success) return json({ error: "Enter a valid email and password." }, 400);
  const user = await signInCustomer(credentials.data.email, credentials.data.password);
  if (!user) return json({ error: "Invalid email or password." }, 401);
  return json({ user });
}
