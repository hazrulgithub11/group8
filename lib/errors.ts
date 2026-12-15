import { ZodError } from "zod";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "TOO_MANY_REQUESTS"
  | "INTERNAL_SERVER_ERROR";

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly details?: Record<string, string[]>;
  readonly isOperational: boolean;

  constructor(options: {
    code: ErrorCode;
    message: string;
    statusCode: number;
    details?: Record<string, string[]>;
    isOperational?: boolean;
    cause?: unknown;
  }) {
    super(options.message, { cause: options.cause });
    this.name = "AppError";
    this.code = options.code;
    this.statusCode = options.statusCode;
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;
  }
}

export class ValidationError extends AppError {
  constructor(
    message = "Request validation failed",
    details?: Record<string, string[]>,
  ) {
    super({
      code: "VALIDATION_ERROR",
      message,
      statusCode: 400,
      details,
    });
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication is required") {
    super({
      code: "UNAUTHORIZED",
      message,
      statusCode: 401,
    });
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to perform this action") {
    super({
      code: "FORBIDDEN",
      message,
      statusCode: 403,
    });
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "The requested resource was not found") {
    super({
      code: "NOT_FOUND",
      message,
      statusCode: 404,
    });
    this.name = "NotFoundError";
  }
}

export class ConflictError extends AppError {
  constructor(message = "A conflicting record already exists") {
    super({
      code: "CONFLICT",
      message,
      statusCode: 409,
    });
    this.name = "ConflictError";
  }
}

export function formatZodError(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    const list = details[key] ?? [];
    list.push(issue.message);
    details[key] = list;
  }

  return details;
}

interface PrismaKnownErrorLike {
  code: string;
  meta?: Record<string, unknown>;
}

function isPrismaKnownError(error: unknown): error is PrismaKnownErrorLike {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string" &&
    (error as { code: string }).code.startsWith("P")
  );
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new ValidationError("Validation failed", formatZodError(error));
  }

  if (isPrismaKnownError(error)) {
    if (error.code === "P2002") {
      return new ConflictError("A record with this unique value already exists");
    }
    if (error.code === "P2025") {
      return new NotFoundError("The requested record could not be found");
    }
  }

  return new AppError({
    code: "INTERNAL_SERVER_ERROR",
    message: "An unexpected error occurred",
    statusCode: 500,
    isOperational: false,
    cause: error,
  });
}
