import { appConfig } from "@/config/app";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-4 px-6 py-16">
      <p className="text-sm text-muted-foreground">{appConfig.name}</p>
      <h1 className="text-4xl font-semibold tracking-tight text-foreground">
        Build the main feature here
      </h1>
      <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
        Auth, database, and layered backend scaffolding were removed. Start
        from this page and add only what the demo needs.
      </p>
    </main>
  );
}
