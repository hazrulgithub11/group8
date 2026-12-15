"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function RefreshButton() {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      disabled={refreshing}
      onClick={() => startTransition(() => router.refresh())}
    >
      <RefreshCw className={cn(refreshing && "animate-spin")} aria-hidden />{" "}
      Refresh
    </Button>
  );
}
