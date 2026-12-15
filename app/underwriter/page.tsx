import Link from "next/link";

import { CaseTable } from "@/features/underwriter/components/case-table";
import { listCases } from "@/features/underwriter/data";
import { byLongestWait, formatWaiting } from "@/features/underwriter/format";
import { cn } from "@/lib/utils";

export default async function UnderwriterPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const view = (await searchParams).view === "decided" ? "decided" : "waiting";
  const cases = await listCases();
  const waiting = cases
    .filter((quote) => quote.status === "REFERRED")
    .sort(byLongestWait);
  const decided = cases
    .filter((quote) => quote.status !== "REFERRED")
    .sort((a, b) => (b.decidedAt ?? "").localeCompare(a.decidedAt ?? ""));
  const shown = view === "waiting" ? waiting : decided;
  const oldest = waiting[0];

  const tabs = [
    {
      id: "waiting",
      label: "Waiting",
      count: waiting.length,
      href: "/underwriter",
    },
    {
      id: "decided",
      label: "Decided",
      count: decided.length,
      href: "/underwriter?view=decided",
    },
  ];

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-balance">
        {waiting.length === 0
          ? "No cases are waiting"
          : `${waiting.length} ${waiting.length === 1 ? "case needs" : "cases need"} your decision`}
      </h1>
      {oldest ? (
        <p className="mt-2 text-muted-foreground">
          {oldest.businessName} has waited longest, at{" "}
          {formatWaiting(oldest.createdAt).toLowerCase()}.
        </p>
      ) : null}

      <nav aria-label="Case lists" className="mt-8 mb-4 flex gap-1">
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={view === tab.id ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              view === tab.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            {tab.label} <span className="tabular-nums">{tab.count}</span>
          </Link>
        ))}
      </nav>

      {shown.length > 0 ? (
        <CaseTable cases={shown} view={view} />
      ) : (
        <div className="rounded-lg border border-dashed px-6 py-16 text-center">
          <p className="font-medium">
            {view === "waiting" ? "You're up to date" : "No decisions yet"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {view === "waiting"
              ? "New cases appear here when the pricing rules refer them."
              : "Cases move here after you accept, counter-offer or decline."}
          </p>
        </div>
      )}
    </>
  );
}
