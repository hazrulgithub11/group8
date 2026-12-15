import type { Metadata } from "next";
import { NewQuoteForm } from "@/components/quote/new-quote-form";

export const metadata: Metadata = {
  title: "Café questionnaire",
};

export default function NewQuotePage() {
  return (
    <main className="min-h-screen bg-background">
      <NewQuoteForm />
    </main>
  );
}
