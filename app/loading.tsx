import { LoadingSpinner } from "@/components/feedback/loading-spinner";

export default function GlobalLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <LoadingSpinner label="Loading workspace..." />
    </main>
  );
}
