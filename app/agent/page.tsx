import type { Metadata } from "next";
import { AgentDashboard } from "@/components/agent/agent-dashboard";

export const metadata: Metadata = { title: "Agent workspace" };

export default function AgentPage() {
  return <AgentDashboard />;
}
