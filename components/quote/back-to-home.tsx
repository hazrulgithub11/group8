import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function BackToHome() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Back to home
    </Link>
  );
}
