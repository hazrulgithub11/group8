import { groupByClient } from "@/features/underwriter/clients";
import { ClientList } from "@/features/underwriter/components/client-list";
import { PageHeader } from "@/features/underwriter/components/panel";
import { listCases } from "@/features/underwriter/data";

export default async function ClientsPage() {
  return (
    <>
      <PageHeader
        title="Clients"
        description="Businesses with at least one case sent to an underwriter"
      />
      <ClientList clients={groupByClient(await listCases())} />
    </>
  );
}
