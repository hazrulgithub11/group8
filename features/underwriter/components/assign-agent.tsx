"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { assignAgent } from "@/features/underwriter/actions";

type Agent = { id: string; email: string };

export function AssignAgent({
  caseId,
  businessName,
  agents,
  assignedTo,
}: {
  caseId: string;
  businessName: string;
  agents: Agent[];
  assignedTo: Agent | null;
}) {
  const [agentId, setAgentId] = useState(assignedTo?.id ?? agents[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (agents.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No agents are set up yet.</p>
    );
  }

  function assign() {
    setError(null);
    startTransition(async () => {
      try {
        setError((await assignAgent(caseId, agentId)).error);
      } catch {
        setError("The agent was not assigned. Try again.");
      }
    });
  }

  return (
    <div className="space-y-1.5">
      {assignedTo ? (
        <p className="text-sm font-medium text-brand">
          With {assignedTo.email}
        </p>
      ) : null}
      {assignedTo && agents.length === 1 ? null : (
        <div className="flex flex-wrap gap-2">
          <select
            aria-label={`Agent for ${businessName}`}
            value={agentId}
            disabled={pending}
            onChange={(event) => setAgentId(event.target.value)}
            className="h-9 max-w-full rounded-lg border bg-card px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
          >
            {agents.map(({ id, email }) => (
              <option key={id} value={id}>
                {email}
              </option>
            ))}
          </select>
          <Button
            type="button"
            onClick={assign}
            disabled={pending || agentId === assignedTo?.id}
          >
            {pending
              ? "Assigning…"
              : assignedTo
                ? "Change agent"
                : "Assign agent"}
          </Button>
        </div>
      )}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
