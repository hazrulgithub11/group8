import type { Metadata } from "next";

import { Sidebar } from "@/features/underwriter/components/sidebar";
import { groupByClient } from "@/features/underwriter/clients";
import { listCases } from "@/features/underwriter/data";
import { byLongestWait } from "@/features/underwriter/format";
import { getRiskLevel } from "@/services/decision.service";

import "./underwriter.css";

export const metadata: Metadata = { title: "Underwriting" };
export const dynamic = "force-dynamic";

export default async function UnderwriterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cases = await listCases();
  const waiting = cases
    .filter((quote) => quote.status === "REFERRED")
    .sort(byLongestWait);

  return (
    <div className="underwriter-app flex min-h-screen flex-col bg-background lg:flex-row">
      <Sidebar
        cases={waiting.map((quote) => ({
          id: quote.id,
          name: quote.businessName,
          risk: getRiskLevel(quote.result),
        }))}
        waitingCount={waiting.length}
        decidedCount={cases.length - waiting.length}
        clientCount={groupByClient(cases).length}
      />
      <main className="mx-auto w-full max-w-[90rem] min-w-0 flex-1 px-4 py-5 lg:px-6">
        {children}
      </main>
    </div>
  );
}
