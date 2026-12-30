import { isMockAuthEnabled } from "@/config/env";
import { logError } from "@/lib/logError";

/**
 * Next.js calls this once when the server starts, before it answers requests.
 * The file name and function name are fixed by Next.js.
 *
 * It stops the server if mock mode is on in production, where the fake accounts
 * would let anyone in. The log then says CONFIG_MOCK_IN_PRODUCTION.
 */
export function register() {
  // process.exit exists only in Node.js, and Next.js can also call this elsewhere.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      isMockAuthEnabled();
    } catch (error) {
      logError("startup", error);
      process.exit(1);
    }
  }
}
