import Link from "next/link";

/** Royal-blue header shared by the underwriter pages; matches the customer home. */
export function UnderwriterHero({ children }: { children: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-hero-deep text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-hero-violet/80 blur-3xl md:size-[28rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 right-[-6rem] size-64 rounded-full bg-hero-plum/70 blur-3xl md:right-[10%] md:size-[24rem]"
      />
      <div className="relative mx-auto max-w-6xl px-4 pt-5 pb-28 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/underwriter"
            className="flex items-center gap-2 rounded-full pr-2 text-sm font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-white/70"
          >
            <span className="grid size-9 place-items-center rounded-full bg-white text-xs font-bold text-brand">
              G8
            </span>
            Café Cover
          </Link>
          <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold">
            Underwriter
          </span>
        </div>
        {children}
      </div>
    </header>
  );
}
