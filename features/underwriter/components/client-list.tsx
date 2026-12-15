"use client";

import { Search, Users } from "lucide-react";
import { useState } from "react";

import { CaseRow } from "@/features/underwriter/components/case-row";
import { Count, Panel } from "@/features/underwriter/components/panel";
import { searchClients, type Client } from "@/features/underwriter/clients";
import { STATUS_LABELS } from "@/features/underwriter/format";

export function ClientList({
  clients,
  selectedId,
}: {
  clients: Client[];
  selectedId?: string;
}) {
  const [search, setSearch] = useState("");
  const shown = searchClients(clients, search);

  return (
    <Panel
      title="Client list"
      icon={Users}
      action={<Count value={shown.length} />}
    >
      <label className="relative block border-b p-3">
        <span className="sr-only">Search by client or case number</span>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-5.5 left-6 size-4 text-muted-foreground"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search client or case"
          className="h-9 w-full rounded-lg border bg-background pr-3 pl-9 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        />
      </label>
      {shown.length > 0 ? (
        <div className="divide-y">
          {shown.map(({ id, name, cases }) => (
            <section key={id} aria-label={name}>
              <h3 className="flex justify-between gap-3 bg-muted/45 px-4 py-2.5 text-xs font-semibold">
                <span className="break-words">{name}</span>
                <span className="shrink-0 font-normal text-muted-foreground">
                  {cases.length} {cases.length === 1 ? "case" : "cases"}
                </span>
              </h3>
              <ul className="divide-y">
                {cases.map((quote) => (
                  <CaseRow
                    key={quote.id}
                    quote={quote}
                    href={`/underwriter/clients?case=${quote.id}`}
                    active={quote.id === selectedId}
                    detail={STATUS_LABELS[quote.status]}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">
          {clients.length > 0
            ? "No clients match. Try a different name or case number."
            : "Clients appear here once a case is referred."}
        </p>
      )}
    </Panel>
  );
}
