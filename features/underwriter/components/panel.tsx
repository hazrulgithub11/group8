import type { LucideIcon } from "lucide-react";

import { RefreshButton } from "@/features/underwriter/components/refresh-button";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-5 lg:mb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <RefreshButton />
    </header>
  );
}

/** Card with an icon heading, as used for the lists in the agent workspace. */
export function Panel({
  title,
  icon: Icon,
  action,
  className,
  children,
}: {
  title: string;
  icon: LucideIcon;
  /** Shown at the right of the heading, for example a count. */
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "min-w-0 overflow-hidden rounded-xl border bg-card shadow-xs",
        className,
      )}
    >
      <div className="flex min-h-12 items-center gap-2.5 border-b px-4 py-2">
        <Icon className="size-4 text-brand" aria-hidden="true" />
        <h2 className="text-sm font-semibold">{title}</h2>
        {action ? <div className="ml-auto">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function Count({ value }: { value: number }) {
  return (
    <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums">
      {value}
    </span>
  );
}

/** One strip of headline figures. */
export function StatStrip({
  stats,
}: {
  stats: { label: string; value: React.ReactNode }[];
}) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border shadow-xs lg:grid-cols-4">
      {stats.map(({ label, value }) => (
        <div key={label} className="bg-card px-4 py-3.5">
          <dt className="text-xs font-semibold text-muted-foreground">
            {label}
          </dt>
          <dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** List on the left, open case on the right. */
export function Workspace({
  list,
  children,
}: {
  list: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(17rem,0.85fr)_minmax(0,1.4fr)]">
      {list}
      <div id="case-review" className="min-w-0 scroll-mt-4">
        {children}
      </div>
    </div>
  );
}

export function EmptyReview() {
  return (
    <div className="flex min-h-52 items-center justify-center rounded-xl border border-dashed bg-card/60 p-6 text-center">
      <p className="text-sm text-muted-foreground">
        Case details will appear here when you have a case to open.
      </p>
    </div>
  );
}
