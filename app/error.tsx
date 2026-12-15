"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/feedback/error-state";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("Unhandled route error:", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <ErrorState
        title="Application error"
        description="Something went wrong while rendering this page. You can retry the request or return home."
        onRetry={reset}
      />
    </main>
  );
}
