import type { Metadata } from "next";

import "./underwriter.css";

export const metadata: Metadata = { title: "Underwriting" };

export default function UnderwriterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main className="min-h-screen bg-background">{children}</main>;
}
