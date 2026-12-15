import { AppHeader } from "@/components/layout/app-header";
import { requirePageAuth } from "@/features/auth/server";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requirePageAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={session.user} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
