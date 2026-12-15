import { groupByClient } from "@/features/underwriter/clients";
import { CaseReview } from "@/features/underwriter/components/case-review";
import { ClientList } from "@/features/underwriter/components/client-list";
import {
  EmptyReview,
  PageHeader,
  Workspace,
} from "@/features/underwriter/components/panel";
import { listCases } from "@/features/underwriter/data";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ case?: string | string[] }>;
}) {
  const requested = (await searchParams).case;
  const cases = await listCases();
  const clients = groupByClient(cases);
  const open = cases.find(({ id }) => id === requested) ?? clients[0]?.cases[0];

  return (
    <>
      <PageHeader
        title="Clients"
        description="Find a client and see every case they have sent."
      />
      <Workspace list={<ClientList clients={clients} selectedId={open?.id} />}>
        {open ? <CaseReview quote={open} /> : <EmptyReview />}
      </Workspace>
    </>
  );
}
