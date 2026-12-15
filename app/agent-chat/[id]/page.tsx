import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseChat } from "@/features/underwriter/components/case-chat";
import { getCase } from "@/features/underwriter/data";
import { describeBusiness } from "@/features/underwriter/format";

export const metadata: Metadata = { title: "Agent chat" };

/**
 * Stand-in for the agent's side of the chat, so both ends can be tested.
 * Remove it once <CaseChat role="AGENT" /> is in the agent workspace.
 */
export default async function AgentChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const quote = await getCase((await params).id);
  if (!quote) notFound();

  return (
    <main className="mx-auto max-w-xl space-y-5 px-4 py-9">
      <header>
        <p className="font-mono text-xs text-muted-foreground">#{quote.id}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight break-words">
          {quote.businessName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {describeBusiness(quote.input)}
        </p>
      </header>
      <div className="rounded-lg bg-card">
        <CaseChat caseId={quote.id} role="AGENT" />
      </div>
    </main>
  );
}
