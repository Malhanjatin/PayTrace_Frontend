import { getFrontendProxySecret, isMockAuthEnabled, isSampleDataAllowed } from "@/config/env";
import { logError } from "@/lib/logError";

/**
 * Next.js calls this once when the server starts, before it answers requests.
 * The file name and function name are fixed by Next.js.
 *
 * It stops the server when a setting is unsafe, and logs the error code:
 *
 * - Mock mode is on in production, where the fake accounts would let anyone in.
 * - FRONTEND_PROXY_SECRET is missing in production, or not valid.
 *
 * It also writes a warning when production shows sample data.
 */
export function register() {
  // process.exit exists only in Node.js, and Next.js can also call this elsewhere.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      isMockAuthEnabled();
      getFrontendProxySecret();
      if (process.env.NODE_ENV === "production" && isSampleDataAllowed()) {
        console.warn("[startup] ALLOW_SAMPLE_DATA is on: the dashboard shows made-up data, not real payments.");
      }
    } catch (error) {
      logError("startup", error);
      process.exit(1);
    }
  }
}
