"use client";

import {
  ClipboardCheck,
  ClipboardList,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const navigation = [
  { href: "/underwriter", label: "Dashboard", icon: LayoutDashboard },
  { href: "/underwriter/waiting", label: "Waiting cases", icon: ClipboardList },
  { href: "/underwriter/clients", label: "Clients", icon: Users },
  { href: "/underwriter/decided", label: "Decided", icon: ClipboardCheck },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-wrap items-center gap-3 bg-foreground px-4 py-3 text-primary-foreground sm:px-6 lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-8 lg:px-5 lg:py-7">
      <Link
        href="/underwriter"
        className="flex items-center gap-3 rounded-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-soft"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        Underwriter workspace
      </Link>
      <nav
        aria-label="Underwriter navigation"
        className="flex w-full gap-1 overflow-x-auto lg:mt-2 lg:flex-col"
      >
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-brand-soft",
                active
                  ? "bg-primary-foreground/14 text-primary-foreground"
                  : "text-primary-foreground/75",
              )}
            >
              <Icon className="size-4" aria-hidden="true" /> {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
