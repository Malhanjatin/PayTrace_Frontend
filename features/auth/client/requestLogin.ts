import type { Credentials } from "../types";

/** Longer than the 10 seconds the server gives FastAPI, so the server can answer first. */
const REQUEST_TIMEOUT_MS = 15_000;
/** Shown when the server cannot be reached or answers with any status not listed below. */
const UNAVAILABLE = "PayTrace is unavailable. Try again shortly.";
/** 400 and 401 share one message, so it never reveals which field was wrong. */
const MESSAGE_BY_STATUS: Record<number, string> = {
  400: "Email or password is incorrect.",
  401: "Email or password is incorrect.",
  429: "Too many attempts. Wait a few minutes and try again.",
};

/**
 * Sends the login to our own server, POST /api/login. On success the server sets
 * the session cookie, so there is no token to handle here.
 *
 * It never throws. A lost connection or a timeout becomes a message too.
 *
 * @returns The error message to show, or null when the login worked.
 */
export async function requestLogin(credentials: Credentials): Promise<string | null> {
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    return response.ok ? null : (MESSAGE_BY_STATUS[response.status] ?? UNAVAILABLE);
  } catch {
    return UNAVAILABLE;
  }
}
