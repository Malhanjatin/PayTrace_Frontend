import "server-only";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

/**
 * The only file that reads or writes the session cookie. It is in lib/ and not
 * in the auth feature because every private request needs the token.
 */

/** Name of the cookie that holds the token. */
const SESSION_COOKIE = "paytrace_session";

/**
 * Settings shared by setting and clearing, because a browser only removes a
 * cookie when these match.
 *
 * - httpOnly: browser code cannot read it, so an injected script cannot steal it.
 * - sameSite "lax": other websites cannot send it along with their own POST requests.
 * - secure: sent only over HTTPS. Off in development, where localhost uses HTTP.
 */
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

/**
 * Adds the session cookie to a response.
 *
 * @param response The response to add the cookie to. It is changed in place.
 * @param token The access token from FastAPI or the mock.
 * @param expiresIn Seconds until the token expires. The cookie disappears then too.
 */
export function setSessionCookie(response: NextResponse, token: string, expiresIn: number): void {
  response.cookies.set(SESSION_COOKIE, token, { ...COOKIE_OPTIONS, maxAge: Math.floor(expiresIn) });
}

/**
 * Removes the session cookie from the browser. Used by logout.
 *
 * @param response The response that carries the removal. It is changed in place.
 */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE, "", { ...COOKIE_OPTIONS, maxAge: 0 });
}

/**
 * Reads the token from the current request. Having a token does not prove it is
 * valid: only FastAPI can say that, so use requireSession or getPrivate.
 *
 * @returns The token, or null when nobody is signed in. Never send it to the browser.
 */
export async function getSessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value || null;
}
