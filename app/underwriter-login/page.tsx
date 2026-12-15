import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/features/underwriter/components/login-form";
import { currentAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Underwriter sign in" };
export const dynamic = "force-dynamic";

export default async function UnderwriterLoginPage() {
  if (await currentAdmin()) redirect("/underwriter");
  return (
    <main className="min-h-screen px-4 py-6">
      <LoginForm />
    </main>
  );
}
