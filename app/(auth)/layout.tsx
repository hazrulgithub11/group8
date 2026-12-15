import Link from "next/link";
import { appConfig } from "@/config/app";
import { ROUTES } from "@/config/routes";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center px-4 sm:px-6">
          <Link
            href={ROUTES.home}
            className="text-sm font-semibold tracking-tight text-foreground"
          >
            {appConfig.name}
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-6">
        {children}
      </main>
    </div>
  );
}
