import { HomeHub } from "@/components/quote/home-hub";
import { QuoteHeader } from "@/components/quote/quote-header";
import { customer } from "@/lib/quote-data";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <QuoteHeader initials={customer.initials} name={customer.name} />
      <HomeHub />
    </main>
  );
}
