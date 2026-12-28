import "server-only";
import { AppError } from "./AppError";

/**
 * Writes an error to the server log as one line, such as
 * "[auth] FASTAPI_TIMEOUT: No answer within 10 seconds."
 *
 * An AppError is logged in full. For any other error only its type is logged,
 * as "UNEXPECTED: TypeError", because its message could contain user input.
 *
 * @param area The feature that failed. It becomes the [auth] part.
 * @param error Whatever was caught.
 */
export function logError(area: string, error: unknown): void {
  const detail =
    error instanceof AppError
      ? error.message
      : `UNEXPECTED: ${error instanceof Error ? error.name : "unknown error"}`;
  console.error(`[${area}] ${detail}`);
}
