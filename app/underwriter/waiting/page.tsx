import { ClipboardList } from "lucide-react";
import { redirect } from "next/navigation";

import { CaseReview } from "@/features/underwriter/components/case-review";
import { CaseRow } from "@/features/underwriter/components/case-row";
import {
  Count,
  EmptyReview,
  PageHeader,
  Panel,
  Workspace,
} from "@/features/underwriter/components/panel";
import { listCases } from "@/features/underwriter/data";
import {
  byLongestWait,
  formatMoney,
  formatWaiting,
} from "@/features/underwriter/format";

export default async function WaitingPage({
  searchParams,
}: {
  searchParams: Promise<{ case?: string | string[] }>;
}) {
  const requested = (await searchParams).case;
  const cases = await listCases();
  const waiting = cases
    .filter((quote) => quote.status === "REFERRED")
    .sort(byLongestWait);
  const selected = waiting.find(({ id }) => id === requested);

  // The requested case has been decided since, so show its outcome.
  if (!selected && cases.some(({ id }) => id === requested)) {
    redirect(`/underwriter/decided?case=${requested}`);
  }
  const open = selected ?? waiting[0];

  return (
    <>
      <PageHeader
        title="Waiting cases"
        description="Review each case and decide. The longest wait is first."
      />
      <Workspace
        list={
          <Panel
            title="Pending decision"
            icon={ClipboardList}
            action={<Count value={waiting.length} />}
          >
            {waiting.length > 0 ? (
              <ul className="divide-y">
                {waiting.map((quote) => (
                  <CaseRow
                    key={quote.id}
                    quote={quote}
                    href={`/underwriter/waiting?case=${quote.id}`}
                    active={quote.id === open?.id}
                    detail={`${formatMoney(quote.result.price)} indicative, waiting ${formatWaiting(quote.createdAt).toLowerCase()}`}
                  />
                ))}
              </ul>
            ) : (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                You&apos;re up to date. New cases appear here when they are
                referred.
              </p>
            )}
          </Panel>
        }
      >
        {open ? <CaseReview quote={open} /> : <EmptyReview />}
      </Workspace>
    </>
  );
}
