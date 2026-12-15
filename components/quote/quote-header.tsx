import { Coffee } from "lucide-react";

export function QuoteHeader({ initials, name }: { initials: string; name: string }) {
  return (
    <header className="relative overflow-hidden bg-hero-deep text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-hero-violet/80 blur-3xl md:size-[28rem]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 right-[-6rem] size-64 rounded-full bg-hero-plum/70 blur-3xl md:right-[10%] md:size-[24rem]"
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-5 pb-28 sm:px-6 md:pb-36">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span className="grid size-9 place-items-center rounded-full bg-white text-xs font-bold text-brand">
              G8
            </span>
            Café Cover
          </p>
          <nav className="flex items-center gap-2">
            <a
              href="#your-quotes"
              className="rounded-full border border-white/60 bg-white/10 px-3.5 py-1.5 text-sm font-semibold backdrop-blur-sm transition hover:bg-white/20"
            >
              Your quotes
            </a>
            <span
              aria-label={`Signed in as ${name}`}
              className="grid size-9 place-items-center rounded-full bg-white/15 text-xs font-semibold tracking-wide backdrop-blur-sm"
            >
              {initials}
            </span>
          </nav>
        </div>

        <div className="relative mt-9 md:mt-14 md:ml-[4%]">
          <p className="text-sm text-white/70">Hi {name} 👋</p>
          <h1 className="mt-2 max-w-[14ch] text-[2.4rem] leading-[1.02] font-bold tracking-tight sm:text-5xl md:text-[4.25rem]">
            Insure your café, question by question.
            <span
              aria-hidden
              className="ml-3 inline-grid size-12 translate-y-1 rotate-[14deg] place-items-center rounded-[1.1rem] bg-promo-cyan align-middle text-brand shadow-[0_14px_30px_-12px_rgb(0_0_0/0.45)] md:ml-5 md:size-20"
            >
              <Coffee className="size-7 md:size-10" strokeWidth={1.4} />
            </span>
          </h1>
          <p className="mt-4 max-w-[34ch] text-[0.95rem] text-white/75 md:text-base">
            Get a price straight away. If your café needs a closer look, a real underwriter
            reviews it and replies here.
          </p>
        </div>
      </div>
    </header>
  );
}
