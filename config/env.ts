import "server-only";
import { AppError } from "@/lib/AppError";

/**
 * The only file that reads API_URL, MOCK_AUTH, FRONTEND_PROXY_SECRET and
 * ALLOW_SAMPLE_DATA, so a setup mistake is always found here. "server-only" makes the build fail if browser code imports it.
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

/** At least 32 visible ASCII characters, because the value is sent in a header. */
const VALID_PROXY_SECRET = /^[\x21-\x7e]{32,}$/;

/**
 * Returns the secret that proves to FastAPI that a visitor's address comes from
 * this server. FastAPI must have the same value. Send it only with the login,
 * and never log it or return it to the browser.
 *
 * Called when the server starts (instrumentation.ts) and again on every login.
 *
 * @returns The secret, or null in development when it is not set.
 * @throws AppError CONFIG_PROXY_SECRET_MISSING if it is not set in production.
 * @throws AppError CONFIG_PROXY_SECRET_INVALID if it is too short or has spaces.
 */
export function getFrontendProxySecret(): string | null {
  const secret = process.env.FRONTEND_PROXY_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV !== "production") return null;
    throw new AppError("CONFIG_PROXY_SECRET_MISSING", "FRONTEND_PROXY_SECRET is not set.");
  }
  if (!VALID_PROXY_SECRET.test(secret)) {
    throw new AppError(
      "CONFIG_PROXY_SECRET_INVALID",
      "FRONTEND_PROXY_SECRET needs at least 32 characters without spaces.",
    );
  }
  return secret;
}

/**
 * Says whether the dashboard may show made-up sample data. Always in development.
 * In production only with ALLOW_SAMPLE_DATA set to the exact text "true", so nobody
 * can mistake sample payments for real ones after a forgotten setting.
 */
export function isSampleDataAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_SAMPLE_DATA === "true";
}
