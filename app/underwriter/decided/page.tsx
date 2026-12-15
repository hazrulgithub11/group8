import { CaseTable } from "@/features/underwriter/components/case-table";
import { PageHeader, Panel } from "@/features/underwriter/components/panel";
import { listCases } from "@/features/underwriter/data";
import { getNow } from "@/features/underwriter/format";

export default async function DecidedPage() {
  const decided = (await listCases())
    .filter((quote) => quote.status !== "REFERRED")
    .sort((a, b) => (b.decidedAt ?? "").localeCompare(a.decidedAt ?? ""));

  return (
    <>
      <PageHeader title="Decided cases" description="Most recent first" />
      <Panel className="overflow-hidden py-0">
        {decided.length > 0 ? (
          <CaseTable cases={decided} view="decided" now={getNow()} />
        ) : (
          <div className="py-12 text-center">
            <p className="font-medium">No decisions yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Cases move here after you accept, counter-offer or decline.
            </p>
          </div>
        )}
      </Panel>
    </>
  );
}
