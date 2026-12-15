import { Inbox } from "lucide-react";

import { AssignAgent } from "@/features/underwriter/components/assign-agent";
import {
  Count,
  PageHeader,
  Panel,
} from "@/features/underwriter/components/panel";
import { listRequests } from "@/features/underwriter/data";
import {
  describeBusiness,
  formatMoney,
  formatWaiting,
} from "@/features/underwriter/format";

export default async function RequestsPage() {
  const { requests, agents } = await listRequests();
  const emails = new Map(agents.map(({ id, email }) => [id, email]));

  return (
    <>
      <PageHeader
        title="New requests"
        description="Give each request to an agent. It comes back to Waiting cases once they have checked it."
      />
      <Panel
        title="Customer requests"
        icon={Inbox}
        action={<Count value={requests.length} />}
      >
        {requests.length > 0 ? (
          <ul className="divide-y">
            {requests.map((quote) => (
              <li
                key={quote.id}
                className="flex flex-wrap items-center justify-between gap-4 px-4 py-4"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold break-words">
                      {quote.cafeName}
                    </span>
                    <span className="font-mono text-[0.65rem] text-muted-foreground">
                      #{quote.reference}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {describeBusiness(quote.input)}, {formatMoney(quote.price)}{" "}
                    indicative
                  </p>
                  {quote.reviewRequestedAt ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Waiting{" "}
                      {formatWaiting(quote.reviewRequestedAt).toLowerCase()}
                    </p>
                  ) : null}
                </div>
                <AssignAgent
                  key={quote.assignedAgentId}
                  caseId={quote.id}
                  businessName={quote.cafeName}
                  agents={agents}
                  assignedTo={
                    quote.assignedAgentId
                      ? {
                          id: quote.assignedAgentId,
                          email:
                            emails.get(quote.assignedAgentId) ?? "an agent",
                        }
                      : null
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            No new requests. They appear here when a customer asks for a review.
          </p>
        )}
      </Panel>
    </>
  );
}
