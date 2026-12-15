import { currentCustomer, signOutCustomer } from "@/lib/customer-auth";
import { json } from "../../quotes/response";

export async function GET() {
  return json({ user: await currentCustomer() });
}

export async function DELETE() {
  await signOutCustomer();
  return json({ user: null });
}
