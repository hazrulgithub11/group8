import type { ZodError } from "zod";

const headers = { "Cache-Control": "no-store" };

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers });
}

export function apiError(
  status: number,
  message: string,
  details?: unknown,
): Response {
  return Response.json(
    details === undefined ? { error: message } : { error: message, details },
    {
      status,
      headers,
    },
  );
}

export function validationError(error: ZodError): Response {
  return apiError(
    400,
    "Invalid request",
    error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    })),
  );
}

/** Reads a JSON body, or returns null when the body isn't valid JSON. */
export async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
