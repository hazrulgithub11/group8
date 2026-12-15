import "server-only";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { currentCustomer, guestCookie, guestEmail } from "@/lib/customer-auth";

export async function customerSession() {
  const cookieStore = await cookies();
  const account = await currentCustomer();

  return {
    email: account?.email ?? guestEmail(cookieStore.get(guestCookie)?.value),
    start() {
      const value = randomBytes(32).toString("hex");
      cookieStore.set(guestCookie, value, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return guestEmail(value)!;
    },
  };
}
