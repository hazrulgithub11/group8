"use client";

import { useEffect } from "react";
import { CircleCheck } from "lucide-react";

export function Toast({
  message,
  open,
  onClose,
}: {
  message: string;
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(onClose, 3200);
    return () => window.clearTimeout(t);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-sm items-center gap-2.5 rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_-16px_rgb(0_0_0/0.55)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:left-auto"
    >
      <CircleCheck className="size-5 shrink-0 text-teal" aria-hidden />
      {message}
    </div>
  );
}
