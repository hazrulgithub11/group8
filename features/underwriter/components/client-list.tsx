"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Panel } from "@/features/underwriter/components/panel";
import { RiskLabel } from "@/features/underwriter/components/risk-label";
import { searchClients, type Client } from "@/features/underwriter/clients";
import {
  describeBusiness,
  formatDateTime,
  formatMoney,
  STATUS_LABELS,
} from "@/features/underwriter/format";
import { getRiskLevel } from "@/services/decision.service";

const COLUMNS =
  "md:grid md:grid-cols-[1.3fr_1.6fr_7rem_7rem_11rem] md:items-center md:gap-4";

export function ClientList({ clients }: { clients: Client[] }) {
  const [search, setSearch] = useState("");
  const shown = searchClients(clients, search);

  return (
    <div className="space-y-4">
      <label className="relative block w-full sm:w-64">
        <span className="sr-only">Search by client or case number</span>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search client or case"
          className="h-9 w-full rounded-lg border bg-card pr-3 pl-9 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
      </label>

      <Panel className="overflow-hidden p-0">
        <div
          aria-hidden="true"
          className={`hidden bg-panel px-4 py-2 text-xs font-medium text-muted-foreground ${COLUMNS}`}
        >
          <span>Client</span>
          <span>Cases</span>
          <span>Latest risk</span>
          <span className="text-right">Latest price</span>
          <span className="text-right">Last submitted</span>
        </div>
        {shown.length > 0 ? (
          <ul className="divide-y">
            {shown.map(({ id, name, cases }) => {
              const latest = cases[0];
              const suggested = latest.status === "REFERRED";
              return (
                <li
                  key={id}
                  className={`flex flex-col items-start gap-1.5 px-4 py-3 text-sm ${COLUMNS}`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold break-words">{name}</p>
                    <p className="text-xs text-muted-foreground">
                      {describeBusiness(latest.input)}
                    </p>
                  </div>
                  <ul className="space-y-0.5">
                    {cases.map((quote) => (
                      <li key={quote.id}>
                        <Link
                          href={`/underwriter/${quote.id}`}
                          className="rounded-sm font-medium text-brand outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                          {quote.id}
                        </Link>{" "}
                        <span className="text-muted-foreground">
                          {STATUS_LABELS[quote.status]}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div>
                    <RiskLabel level={getRiskLevel(latest.result)} />
                  </div>
                  <div className="md:text-right">
                    <span className="font-semibold tabular-nums">
                      {suggested
                        ? formatMoney(latest.result.price)
                        : latest.finalPrice === null
                          ? "None"
                          : formatMoney(latest.finalPrice)}
                    </span>
                    {suggested ? (
                      <span className="ml-1.5 text-xs text-muted-foreground md:ml-0 md:block">
                        Suggested
                      </span>
                    ) : null}
                  </div>
                  <div className="text-muted-foreground tabular-nums md:text-right">
                    <span className="md:sr-only">Last submitted </span>
                    {formatDateTime(latest.createdAt)}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="px-4 py-12 text-center">
            <p className="font-medium">
              {clients.length > 0 ? "No clients match" : "No clients yet"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {clients.length > 0
                ? "Try a different name or case number."
                : "Clients appear here once a case is referred."}
            </p>
          </div>
        )}
      </Panel>
    </div>
  );
}
