import type { AgentCase } from "@/types/quote";

type Agent = { id: string };

export class AgentApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api/agent${path}`, { cache: "no-store", ...options });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message = typeof body?.error === "string" ? body.error : "The request failed. Try again.";
    throw new AgentApiError(message, response.status);
  }
  return response.json();
}

function post(body: Record<string, string>): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export const agentApi = {
  session: (signal?: AbortSignal) => request<{ agent: Agent | null }>("/session", { signal }),
  signIn: (email: string, password: string) => request("/session", post({ email, password })),
  signOut: () => request("/session", { method: "DELETE" }),
  cases: (signal: AbortSignal, outgoing = false) =>
    request<AgentCase[]>(outgoing ? "/cases?view=outgoing" : "/cases", { signal }),
  detail: (id: string, signal: AbortSignal) =>
    request<AgentCase>(`/cases/${encodeURIComponent(id)}`, { signal }),
  forward: (id: string, note: string) =>
    request<AgentCase>(`/cases/${encodeURIComponent(id)}/forward`, post({ note })),
};
