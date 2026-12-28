import "server-only";
import { AppError } from "@/lib/AppError";

/**
 * The only file that reads API_URL and MOCK_AUTH, so a setup mistake is always
 * found here. "server-only" makes the build fail if browser code imports it.
 */

/**
 * Says whether logins should use the fake accounts instead of FastAPI.
 * Only the exact text "true" turns it on.
 *
 * Called when the server starts (instrumentation.ts) and again on every login.
 *
 * @throws AppError CONFIG_MOCK_IN_PRODUCTION if it is on in production, where
 *   the fake accounts would let anyone in.
 */
export function isMockAuthEnabled(): boolean {
  if (process.env.MOCK_AUTH !== "true") return false;
  if (process.env.NODE_ENV === "production") {
    throw new AppError(
      "CONFIG_MOCK_IN_PRODUCTION",
      "MOCK_AUTH=true is not allowed when NODE_ENV is production.",
    );
  }
  return true;
}

/**
 * Returns the base URL of FastAPI. Trailing slashes are removed so that adding
 * a path never produces a double slash.
 *
 * @throws AppError CONFIG_API_URL_MISSING if API_URL is not set.
 */
export function getApiUrl(): string {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) throw new AppError("CONFIG_API_URL_MISSING", "API_URL is not set.");
  return apiUrl.replace(/\/+$/, "");
}
