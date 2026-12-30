import "server-only";
import { getApiUrl } from "@/config/env";
import { AppError } from "./AppError";

/** How long to wait for FastAPI before giving up. */
const TIMEOUT_SECONDS = 10;

/**
 * Sends one request to FastAPI and returns the raw response. Every call to
 * FastAPI goes through here, and lint blocks fetch in other server files, so the
 * server can never be made to fetch an address that a user chose.
 *
 * Answers are never cached, because they can be private to one company.
 * Redirects are refused, so a password or token cannot be forwarded elsewhere.
 *
 * @param path Fixed path that starts with "/api/v1/". It is added to API_URL.
 * @param init Method, headers and body.
 * @throws AppError CONFIG_API_URL_MISSING if API_URL is not set.
 * @throws AppError FASTAPI_TIMEOUT if FastAPI is too slow.
 * @throws AppError FASTAPI_UNREACHABLE if the connection fails.
 */
export async function callFastApi(
  path: `/api/v1/${string}`,
  init: Pick<RequestInit, "method" | "headers" | "body">,
): Promise<Response> {
  const url = `${getApiUrl()}${path}`;
  try {
    return await fetch(url, {
      ...init,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_SECONDS * 1000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new AppError("FASTAPI_TIMEOUT", `No answer within ${TIMEOUT_SECONDS} seconds.`);
    }
    throw new AppError("FASTAPI_UNREACHABLE", "Could not connect to API_URL.");
  }
}
