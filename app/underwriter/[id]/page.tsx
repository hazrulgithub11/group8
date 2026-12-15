import { notFound, redirect } from "next/navigation";

import { getCase } from "@/features/underwriter/data";

/** Short link to a case: opens it in the list it belongs to. */
export default async function UnderwriterCasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const quote = await getCase((await params).id);
  if (quote?.status === "REFERRED") {
    redirect(`/underwriter/waiting?case=${quote.id}`);
  }
  if (quote?.decidedAt) redirect(`/underwriter/decided?case=${quote.id}`);
  notFound();
}
