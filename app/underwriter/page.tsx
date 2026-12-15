import { Dashboard } from "@/features/underwriter/components/dashboard";
import { PageHeader } from "@/features/underwriter/components/panel";
import { listCases } from "@/features/underwriter/data";
import { getNow } from "@/features/underwriter/format";

export default async function UnderwriterPage() {
  const cases = await listCases();
  const count = (
    id: string,
    label: string,
    test: (status: string) => boolean,
  ) => ({
    id,
    label,
    count: cases.filter((quote) => test(quote.status)).length,
  });

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Cases the pricing rules sent to an underwriter. Select a reason or wait time to filter."
      />
      <Dashboard
        waiting={cases.filter((quote) => quote.status === "REFERRED")}
        decisions={[
          count("accepted", "Accepted", (s) => s === "APPROVED"),
          count(
            "countered",
            "Counter-offer sent",
            (s) => s === "COUNTER_OFFERED",
          ),
          count("declined", "Declined", (s) => s === "DECLINED"),
          count("bought", "Bought by customer", (s) => s === "BOUGHT"),
        ]}
        now={getNow()}
      />
    </>
  );
}
