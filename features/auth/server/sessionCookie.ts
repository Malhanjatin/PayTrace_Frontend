import "server-only";
import type { NextResponse } from "next/server";

/** Name of the cookie that holds the token. */
const SESSION_COOKIE = "paytrace_session";

/**
 * Adds the session cookie to a response.
 *
 * - httpOnly: browser code cannot read it, so an injected script cannot steal it.
 * - sameSite "lax": other websites cannot send it along with their own POST requests.
 * - secure: sent only over HTTPS. Off in development, where localhost uses HTTP.
 * - maxAge: the cookie disappears when the token expires.
 *
 * @param response The response to add the cookie to. It is changed in place.
 * @param token The access token from FastAPI or the mock.
 * @param expiresIn Seconds until the token expires.
 */
export function setSessionCookie(response: NextResponse, token: string, expiresIn: number): void {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(expiresIn),
  });
}
