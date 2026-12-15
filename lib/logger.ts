import "server-only";

type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const SENSITIVE_KEY_PATTERN =
  /pass(word)?|secret|token|authorization|cookie|api[-_]?key/i;

function resolveLogLevel(): LogLevel {
  const configured = process.env.LOG_LEVEL;
  if (
    configured === "debug" ||
    configured === "info" ||
    configured === "warn" ||
    configured === "error"
  ) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    return "info";
  }
  if (process.env.NODE_ENV === "test") {
    return "warn";
  }
  return "debug";
}

function sanitizeContext(
  context?: Record<string, unknown>,
): Record<string, unknown> | undefined {
  if (!context) {
    return undefined;
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(context)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      sanitized[key] = "[REDACTED]";
    } else if (value instanceof Error) {
      sanitized[key] = {
        name: value.name,
        message: value.message,
      };
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

function writeLog(
  level: LogLevel,
  message: string,
  context?: Record<string, unknown>,
): void {
  const activeLevel = resolveLogLevel();
  if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[activeLevel]) {
    return;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(context ? { context: sanitizeContext(context) } : {}),
  };

  const payload = JSON.stringify(entry);
  if (level === "error") {
    console.error(payload);
  } else {
    console.warn(payload);
  }
}

export const logger = {
  debug(message: string, context?: Record<string, unknown>): void {
    writeLog("debug", message, context);
  },
  info(message: string, context?: Record<string, unknown>): void {
    writeLog("info", message, context);
  },
  warn(message: string, context?: Record<string, unknown>): void {
    writeLog("warn", message, context);
  },
  error(message: string, context?: Record<string, unknown>): void {
    writeLog("error", message, context);
  },
};
