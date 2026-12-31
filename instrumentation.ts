import { getFrontendProxySecret, isMockAuthEnabled } from "@/config/env";
import { logError } from "@/lib/logError";

/**
 * Next.js calls this once when the server starts, before it answers requests.
 * The file name and function name are fixed by Next.js.
 *
 * It stops the server when a setting is unsafe, and logs the error code:
 *
 * - Mock mode is on in production, where the fake accounts would let anyone in.
 * - FRONTEND_PROXY_SECRET is missing in production, or not valid.
 */
export function register() {
  // process.exit exists only in Node.js, and Next.js can also call this elsewhere.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      isMockAuthEnabled();
      getFrontendProxySecret();
    } catch (error) {
      logError("startup", error);
      process.exit(1);
    }
  }
}
