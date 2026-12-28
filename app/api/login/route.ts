import { NextResponse } from "next/server";
import { authenticate } from "@/features/auth/server/authenticate";
import { parseCredentials } from "@/features/auth/server/parseCredentials";
import { setSessionCookie } from "@/features/auth/server/sessionCookie";
import type { LoginError } from "@/features/auth/types";
import { logError } from "@/lib/logError";

/** The HTTP status for each reason a login can fail. requestLogin.ts turns these into messages. */
const STATUS: Record<LoginError, number> = {
  invalid_request: 400,
  invalid_credentials: 401,
  rate_limited: 429,
  unavailable: 503,
};

/**
 * Builds the response for a failed login.
 *
 * @param error Why it failed. Sent as { error } with the matching status.
 */
function fail(error: LoginError) {
  return NextResponse.json({ error }, { status: STATUS[error] });
}

/**
 * POST /api/login. The browser calls this instead of FastAPI, so the token
 * never reaches browser code.
 *
 * 1. Read and check the email and password.
 * 2. Ask FastAPI, or the mock, whether they are correct.
 * 3. If they are, store the token in an httpOnly cookie and answer { ok: true }.
 *
 * Anything that breaks on our side is logged with its error code, and the
 * browser is only told "unavailable" (503).
 *
 * @param request JSON body with { email, password }.
 */
export async function POST(request: Request) {
  const credentials = await parseCredentials(request);
  if (!credentials) return fail("invalid_request");

  try {
    const result = await authenticate(credentials);
    if (!result.ok) return fail(result.error);

    const response = NextResponse.json({ ok: true });
    setSessionCookie(response, result.token, result.expiresIn);
    return response;
  } catch (error) {
    logError("auth", error);
    return fail("unavailable");
  }
}
