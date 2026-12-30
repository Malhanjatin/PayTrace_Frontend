import "server-only";
import { AppError } from "@/lib/AppError";
import { callFastApi } from "@/lib/callFastApi";
import type { Credentials } from "../types";
import type { AuthResult } from "./authResult";

/**
 * Asks FastAPI whether the login is correct and turns its answer into an AuthResult.
 *
 * 200 returns the token, 401 and 422 mean incorrect, 429 means too many attempts.
 *
 * @throws AppError FASTAPI_BAD_STATUS for any other status.
 * @throws AppError FASTAPI_BAD_RESPONSE if a 200 answer has no usable token.
 * @throws AppError from callFastApi if no answer arrives at all.
 */
export async function fastApiLogin({ email, password }: Credentials): Promise<AuthResult> {
  const response = await callFastApi("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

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
