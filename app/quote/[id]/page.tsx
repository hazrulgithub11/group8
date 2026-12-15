import type { Metadata } from "next";
import { QuoteDetailLoader } from "@/components/quote/quote-detail-loader";

export const metadata: Metadata = {
  title: "Your quote",
};

export default async function QuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="min-h-screen bg-background">
      <QuoteDetailLoader id={id} />
    </main>
  );
}
