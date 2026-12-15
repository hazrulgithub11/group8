import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Sidebar } from "@/features/underwriter/components/sidebar";

import { LOGIN_PATH } from "@/features/underwriter/data";
import { currentAdmin } from "@/lib/admin-session";

import "./underwriter.css";

export const metadata: Metadata = { title: "Underwriter workspace" };
export const dynamic = "force-dynamic";

/** Same frame as the agent workspace (components/agent/agent-dashboard.tsx). */
export default async function UnderwriterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await currentAdmin())) redirect(LOGIN_PATH);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <Sidebar />
      <main className="min-w-0 px-4 py-6 sm:px-7 lg:px-9 lg:py-9">
        <div className="mx-auto max-w-[92rem]">{children}</div>
      </main>
    </div>
  );
}
