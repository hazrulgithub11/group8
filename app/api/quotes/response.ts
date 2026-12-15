import { z } from "zod";
import type { SavedQuote } from "@/types/quote";

export const quoteId = z.uuid();

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function readJsonBody(request: Request): Promise<unknown> {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") return json({ error: "Send an application/json body." }, 415);
  try {
    return await request.json();
  } catch {
    return json({ error: "The request body is not valid JSON." }, 400);
  }
}

export function quoteResponse(quote: SavedQuote | "conflict" | null, conflictMessage: string) {
  if (quote === "conflict") return json({ error: conflictMessage }, 409);
  if (!quote) return json({ error: "Quote not found." }, 404);
  return json(quote);
}
