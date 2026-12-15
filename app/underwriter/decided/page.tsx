import { ClipboardCheck } from "lucide-react";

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
  formatDateTime,
  STATUS_LABELS,
} from "@/features/underwriter/format";

export default async function DecidedPage({
  searchParams,
}: {
  searchParams: Promise<{ case?: string | string[] }>;
}) {
  const requested = (await searchParams).case;
  const cases = await listCases();
  const decided = cases
    .filter((quote) => quote.status !== "REFERRED")
    .sort((a, b) => (b.decidedAt ?? "").localeCompare(a.decidedAt ?? ""));
  const open = decided.find(({ id }) => id === requested) ?? decided[0];
  const nextCase = cases
    .filter((quote) => quote.status === "REFERRED")
    .sort(byLongestWait)[0];

  return (
    <>
      <PageHeader
        title="Decided"
        description="Cases you accepted, countered or declined."
      />
      <Workspace
        list={
          <Panel
            title="Sent to customers"
            icon={ClipboardCheck}
            action={<Count value={decided.length} />}
          >
            {decided.length > 0 ? (
              <ul className="divide-y">
                {decided.map((quote) => (
                  <CaseRow
                    key={quote.id}
                    quote={quote}
                    href={`/underwriter/decided?case=${quote.id}`}
                    active={quote.id === open?.id}
                    detail={`${STATUS_LABELS[quote.status]}${quote.decidedAt ? `, ${formatDateTime(quote.decidedAt)}` : ""}`}
                  />
                ))}
              </ul>
            ) : (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                You haven&apos;t decided any cases yet.
              </p>
            )}
          </Panel>
        }
      >
        {open ? (
          <CaseReview quote={open} nextCase={nextCase} />
        ) : (
          <EmptyReview />
        )}
      </Workspace>
    </>
  );
}
