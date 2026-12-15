"use client";

import { ClipboardCheck, LayoutDashboard, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { RiskLevel } from "@/features/underwriter/types";
import { cn } from "@/lib/utils";

export type SidebarCase = { id: string; name: string; risk: RiskLevel };

const focus =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-white/70";

export function Sidebar({
  cases,
  waitingCount,
  decidedCount,
  clientCount,
}: {
  cases: SidebarCase[];
  waitingCount: number;
  decidedCount: number;
  clientCount: number;
}) {
  const pathname = usePathname();
  const links = [
    {
      href: "/underwriter",
      label: "Dashboard",
      icon: LayoutDashboard,
      count: waitingCount,
    },
    {
      href: "/underwriter/decided",
      label: "Decided",
      icon: ClipboardCheck,
      count: decidedCount,
    },
    {
      href: "/underwriter/clients",
      label: "Clients",
      icon: Users,
      count: clientCount,
    },
  ];

  return (
    <aside className="shrink-0 bg-hero-deep text-white lg:w-60">
      <div className="flex flex-col lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center gap-2.5 px-4 pt-4 pb-2 lg:py-5">
          <span className="grid size-8 place-items-center rounded-lg bg-white text-xs font-bold text-brand">
            G8
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">Café Cover</span>
            <span className="block text-xs text-white/75">Underwriting</span>
          </span>
        </div>

        <nav
          aria-label="Underwriting"
          className="flex gap-1 px-3 pb-3 lg:flex-col"
        >
          {links.map(({ href, label, icon: Icon, count }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium lg:gap-2.5",
                  focus,
                  active
                    ? "bg-white text-brand"
                    : "text-white/85 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="hidden size-4 sm:block" aria-hidden="true" />
                {label}
                <span className="ml-auto text-xs tabular-nums">{count}</span>
              </Link>
            );
          })}
        </nav>

        {cases.length > 0 ? (
          <nav
            aria-labelledby="sidebar-waiting"
            className="hidden min-h-0 flex-1 flex-col border-t border-white/15 px-3 pt-4 pb-3 lg:flex"
          >
            <h2
              id="sidebar-waiting"
              className="px-3 pb-2 text-xs font-medium text-white/75"
            >
              Waiting, oldest first
            </h2>
            <ul className="min-h-0 space-y-0.5 overflow-y-auto">
              {cases.map((item) => {
                const active = pathname === `/underwriter/${item.id}`;
                return (
                  <li key={item.id}>
                    <Link
                      href={`/underwriter/${item.id}`}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm",
                        focus,
                        "focus-visible:ring-inset",
                        active
                          ? "bg-white font-medium text-brand"
                          : "text-white/85 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <span className="truncate">{item.name}</span>
                      {item.risk === "HIGH" ? (
                        <span
                          className={cn(
                            "ml-auto shrink-0 rounded px-1.5 text-xs font-medium",
                            active
                              ? "bg-promo-blush text-foreground"
                              : "bg-white/15",
                          )}
                        >
                          High<span className="sr-only"> risk</span>
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
      </div>
    </aside>
  );
}
