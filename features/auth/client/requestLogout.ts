/** Give up after this long, so the button does not stay busy forever. */
const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Asks our own server to sign the user out, POST /api/logout. Only the server can
 * remove the session cookie, because browser code cannot touch it.
 *
 * @returns True when the cookie is gone, false when the request failed.
 */
export async function requestLogout(): Promise<boolean> {
  try {
    const response = await fetch("/api/logout", {
      method: "POST",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}
