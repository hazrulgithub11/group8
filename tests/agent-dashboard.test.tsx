/** @vitest-environment jsdom */
import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { AgentDashboard } from "@/components/agent/agent-dashboard";
import type { AgentCase } from "@/types/quote";

afterEach(() => vi.unstubAllGlobals());

it("loads assigned cases, groups clients, and moves a forwarded review to Outgoing", async () => {
  const user = userEvent.setup();
  const assigned: AgentCase = {
    id: "01020304-0000-4000-8000-000000000001",
    cafeName: "Corner Roast",
    client: { id: "customer-01", email: "roast@example.test" },
    createdAt: "15 Dec 2026",
    reviewRequestedAt: "2026-12-15T10:00:00Z",
    agentAssignedAt: "2026-12-15T10:05:00Z",
    assignedAgentId: "agent-01",
    agentNote: null,
    input: { buildingType: "WOOD", staffCount: 3, hasFryer: true, annualRevenue: 200000 },
    status: "REFERRED",
    price: 1450,
    factors: [{ label: "Wooden building", amount: 250 }],
    referReasons: ["Fryer in a wooden building"],
  };
  const note = "Confirmed fryer protection.";
  const request = vi.fn(async (path: string) => {
    if (path === "/api/agent/session") return Response.json({ agent: { id: "agent-01" } });
    if (path === "/api/agent/cases") return Response.json([assigned]);
    if (path === "/api/agent/cases?view=outgoing") return Response.json([]);
    if (path === `/api/agent/cases/${assigned.id}`) return Response.json(assigned);
    if (path === `/api/agent/cases/${assigned.id}/forward`) {
      return Response.json({ ...assigned, forwardedAt: "2026-12-15T10:30:00Z", agentNote: note });
    }
    return Response.json({ error: "Unexpected request" }, { status: 500 });
  });
  vi.stubGlobal("fetch", request);

  render(<AgentDashboard />);
  expect(await screen.findByText("Fryer in a wooden building")).toBeInTheDocument();
  const nav = screen.getByRole("navigation", { name: "Agent navigation" });
  await user.click(within(nav).getByRole("button", { name: "Clients" }));
  expect(within(screen.getByRole("region", { name: "Clients" })).getByText("roast@example.test")).toBeInTheDocument();
  await user.click(within(nav).getByRole("button", { name: "Incoming" }));
  expect(screen.getByRole("heading", { name: "Incoming", level: 1 })).toBeInTheDocument();
  await user.type(screen.getByLabelText("Note to underwriter"), note);
  await user.click(screen.getByRole("button", { name: "Forward to underwriter" }));

  expect(await screen.findByRole("heading", { name: "Outgoing", level: 1 })).toBeInTheDocument();
  expect(within(screen.getByRole("region", { name: "Forwarded to underwriting" })).getByText(note)).toBeInTheDocument();
  expect(request).toHaveBeenCalledWith(`/api/agent/cases/${assigned.id}/forward`, expect.objectContaining({
    method: "POST",
    body: JSON.stringify({ note }),
  }));
  await user.click(within(nav).getByRole("button", { name: "Assigned cases" }));
  expect(screen.getByText("No cases are assigned to you.")).toBeInTheDocument();
});
