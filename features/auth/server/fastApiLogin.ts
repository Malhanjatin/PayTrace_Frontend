import "server-only";
import { getApiUrl } from "@/config/env";
import { AppError } from "@/lib/AppError";
import type { Credentials } from "../types";
import type { AuthResult } from "./authResult";

/** How long to wait for FastAPI before giving up. */
const TIMEOUT_SECONDS = 10;

/**
 * Asks FastAPI whether the login is correct and turns its answer into an AuthResult.
 *
 * 200 returns the token, 401 and 422 mean incorrect, 429 means too many attempts.
 *
 * @throws AppError FASTAPI_BAD_STATUS for any other status.
 * @throws AppError FASTAPI_BAD_RESPONSE if a 200 answer has no usable token.
 * @throws AppError from callFastApi if no answer arrives at all.
 */
export async function fastApiLogin(credentials: Credentials): Promise<AuthResult> {
  const response = await callFastApi(credentials);

  // 422 is FastAPI's answer to input it will not accept, so it is not a valid login either.
  if (response.status === 401 || response.status === 422) {
    return { ok: false, error: "invalid_credentials" };
  }
  if (response.status === 429) return { ok: false, error: "rate_limited" };
  if (!response.ok) {
    throw new AppError("FASTAPI_BAD_STATUS", `Login endpoint answered ${response.status}.`);
  }

  const body: unknown = await response.json().catch(() => null);
  if (!isTokenResponse(body)) {
    throw new AppError("FASTAPI_BAD_RESPONSE", "Expected { access_token, expires_in }.");
  }
  return { ok: true, token: body.access_token, expiresIn: body.expires_in };
}

/**
 * Sends POST {API_URL}/api/v1/auth/login and returns the raw response.
 * The answer is never cached. Redirects are refused, so the password cannot be
 * forwarded to another address.
 *
 * @throws AppError CONFIG_API_URL_MISSING if API_URL is not set.
 * @throws AppError FASTAPI_TIMEOUT if FastAPI is too slow.
 * @throws AppError FASTAPI_UNREACHABLE if the connection fails.
 */
async function callFastApi({ email, password }: Credentials): Promise<Response> {
  const url = `${getApiUrl()}/api/v1/auth/login`;
  try {
    return await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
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

/**
 * Checks that FastAPI's answer contains a non-empty access_token and a positive
 * expires_in. TypeScript cannot check data that arrives while the app is
 * running, so without this a changed API could store a broken cookie.
 */
function isTokenResponse(body: unknown): body is { access_token: string; expires_in: number } {
  if (typeof body !== "object" || body === null) return false;
  const { access_token, expires_in } = body as Record<string, unknown>;
  return (
    typeof access_token === "string" &&
    access_token.length > 0 &&
    typeof expires_in === "number" &&
    Number.isFinite(expires_in) &&
    expires_in > 0
  );
}
