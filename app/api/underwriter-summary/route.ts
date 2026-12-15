import Anthropic, { CredentialsError } from "@anthropic-ai/sdk";

import { summaryRequestSchema } from "@/schemas/underwriter-summary.schema";
import { priceQuote } from "@/services/pricing.service";
import {
  summarizeForUnderwriter,
  SummaryUnavailableError,
} from "@/services/underwriter-summary.service";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };

function error(status: number, message: string, details?: unknown) {
  return Response.json({ error: message, details }, { status, headers });
}

/**
 * POST /api/underwriter-summary
 * Body: { cafeName?, input: QuoteInput, conversation: { role, text }[] }
 * Prices the case, and if it is referred, returns a Claude Haiku brief to
 * forward to the underwriter along with the engine result.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error(400, "Send a JSON body");
  }

  const parsed = summaryRequestSchema.safeParse(body);
  if (!parsed.success) {
    return error(
      400,
      "Invalid request",
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  const { cafeName, input, conversation } = parsed.data;
  const priceResult = priceQuote(input);
  if (priceResult.decision !== "REFER") {
    return error(
      409,
      "This case gets an instant quote, so it doesn't go to an underwriter",
    );
  }

  try {
    const brief = await summarizeForUnderwriter({
      cafeName,
      input,
      priceResult,
      conversation,
    });
    return Response.json({ brief, priceResult }, { headers });
  } catch (err) {
    if (err instanceof SummaryUnavailableError) {
      return error(502, err.message);
    }
    if (
      err instanceof CredentialsError ||
      err instanceof Anthropic.AuthenticationError
    ) {
      return error(
        503,
        "The summary service isn't configured. Set ANTHROPIC_API_KEY.",
      );
    }
    if (err instanceof Anthropic.RateLimitError) {
      return error(503, "The summary service is busy. Try again shortly.");
    }
    if (err instanceof Anthropic.APIError) {
      return error(502, "The summary service failed. Try again shortly.");
    }
    throw err;
  }
}
