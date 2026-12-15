import { HomeHub } from "@/components/quote/home-hub";
import { QuoteHeader } from "@/components/quote/quote-header";
import { customer } from "@/lib/quote-data";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-4 px-6 py-16">
      <p className="text-sm text-muted-foreground">{appConfig.name}</p>
      <h1 className="text-4xl font-semibold tracking-tight text-foreground">
        Quote and Buy
      </h1>
      <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
        Café insurance quotes and underwriting reviews.
      </p>
    </main>
  );
}
