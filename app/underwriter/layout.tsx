import type { Metadata } from "next";

import { Sidebar } from "@/features/underwriter/components/sidebar";

import "./underwriter.css";

export const metadata: Metadata = { title: "Underwriter workspace" };
export const dynamic = "force-dynamic";

/** Same frame as the agent workspace (components/agent/agent-dashboard.tsx). */
export default function UnderwriterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <Sidebar />
      <main className="min-w-0 px-4 py-6 sm:px-7 lg:px-9 lg:py-9">
        <div className="mx-auto max-w-[92rem]">{children}</div>
      </main>
    </div>
  );
}
