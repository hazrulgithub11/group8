import { NextResponse } from "next/server";
import type { AppError } from "@/lib/errors";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

export function apiOk<T, M = Record<string, unknown>>(
  data: T,
  meta?: M,
  status = 200,
): NextResponse<ApiSuccessResponse<T, M>> {
  const body: ApiSuccessResponse<T, M> =
    meta !== undefined ? { success: true, data, meta } : { success: true, data };
  return NextResponse.json(body, { status });
}

export function apiCreated<T>(data: T): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json({ success: true, data }, { status: 201 });
}

export function apiNoContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function apiError(error: AppError): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    },
    { status: error.statusCode },
  );
}
