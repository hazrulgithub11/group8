import { ClipboardCheck } from "lucide-react";
import Link from "next/link";

import { CaseTable } from "@/features/underwriter/components/case-table";
import { UnderwriterHero } from "@/features/underwriter/components/underwriter-hero";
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
      <UnderwriterHero>
        <div className="mt-9 flex items-center justify-between gap-6 md:mt-12">
          <div>
            <h1 className="max-w-[16ch] text-[2.4rem] leading-[1.05] font-bold tracking-tight sm:text-5xl">
              {waiting.length === 0
                ? "No cases are waiting"
                : `${waiting.length} ${waiting.length === 1 ? "case needs" : "cases need"} your decision`}
            </h1>
            {oldest ? (
              <p className="mt-3 text-white/80">
                {oldest.businessName} has waited longest, at{" "}
                {formatWaiting(oldest.createdAt).toLowerCase()}.
              </p>
            ) : null}
          </div>
          <span
            aria-hidden="true"
            className="hidden size-20 shrink-0 rotate-[10deg] place-items-center rounded-[1.4rem] bg-promo-cyan text-brand sm:grid md:mr-10"
          >
            <ClipboardCheck className="size-10" strokeWidth={1.4} />
          </span>
        </div>
      </UnderwriterHero>

      <div className="relative mx-auto -mt-16 max-w-6xl px-3 pb-16 sm:px-6">
        <div className="overflow-hidden rounded-[1.25rem] bg-card shadow-[0_18px_40px_-24px_rgb(14_11_200/0.45)]">
          <nav aria-label="Case lists" className="flex gap-2 px-5 py-5 sm:px-7">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={view === tab.id ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  view === tab.id
                    ? "bg-brand text-white"
                    : "bg-panel text-brand hover:bg-brand-soft",
                )}
              >
                {tab.label} <span className="tabular-nums">{tab.count}</span>
              </Link>
            ))}
          </nav>

          {shown.length > 0 ? (
            <CaseTable cases={shown} view={view} />
          ) : (
            <div className="border-t px-6 py-16 text-center">
              <p className="text-lg font-semibold">
                {view === "waiting" ? "You're up to date" : "No decisions yet"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {view === "waiting"
                  ? "New cases appear here when the pricing rules refer them."
                  : "Cases move here after you accept, counter-offer or decline."}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
