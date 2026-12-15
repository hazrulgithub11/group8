import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { apiError } from "@/lib/api-response";
import { formatZodError, toAppError, ValidationError } from "@/lib/errors";
import { logger } from "@/lib/logger";

export type RouteContext<TParams = Record<string, string>> = {
  params: Promise<TParams>;
};

export type ApiRouteHandler<TParams = Record<string, string>> = (
  request: Request,
  context: RouteContext<TParams>,
) => Promise<Response> | Response;

/**
 * Wraps a Next.js Route Handler with centralized error translation
 * and structured logging so route files stay thin and predictable.
 */
export function withApiHandler<TParams = Record<string, string>>(
  handler: ApiRouteHandler<TParams>,
): ApiRouteHandler<TParams> {
  return async (request: Request, context: RouteContext<TParams>) => {
    try {
      return await handler(request, context);
    } catch (error: unknown) {
      const appError = toAppError(error);

      if (appError.statusCode >= 500) {
        logger.error("Unhandled API route error", {
          method: request.method,
          url: request.url,
          code: appError.code,
          cause: error,
        });
      } else {
        logger.debug("Operational API route error", {
          method: request.method,
          url: request.url,
          code: appError.code,
          statusCode: appError.statusCode,
        });
      }

      return apiError(appError);
    }
  };
}

export async function parseJsonBody<TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
): Promise<z.infer<TSchema>> {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    throw new ValidationError("Request body must be valid JSON");
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError("Validation failed", formatZodError(parsed.error));
  }

  return parsed.data;
}

export function parseSearchParams<TSchema extends z.ZodType>(
  url: string,
  schema: TSchema,
): z.infer<TSchema> {
  const { searchParams } = new URL(url);
  const entries: Record<string, string> = {};

  searchParams.forEach((value, key) => {
    entries[key] = value;
  });

  const parsed = schema.safeParse(entries);
  if (!parsed.success) {
    throw new ValidationError(
      "Invalid query parameters",
      formatZodError(parsed.error),
    );
  }

  return parsed.data;
}

export function methodNotAllowed(allowed: readonly string[]): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "METHOD_NOT_ALLOWED",
        message: `Method not allowed. Allowed methods: ${allowed.join(", ")}`,
      },
    },
    {
      status: 405,
      headers: { Allow: allowed.join(", ") },
    },
  );
}
