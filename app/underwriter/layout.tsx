import type { Metadata } from "next";
import Link from "next/link";

import "./underwriter.css";

export const metadata: Metadata = { title: "Underwriting" };

export default function UnderwriterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="underwriter min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/underwriter"
            className="rounded-sm font-semibold tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Quote &amp; Buy
          </Link>
          <span className="text-sm text-muted-foreground">Underwriter</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
