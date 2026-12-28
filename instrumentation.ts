import { isMockAuthEnabled } from "@/config/env";

/**
 * Next.js calls this once when the server starts, before it answers requests.
 * The file name and function name are fixed by Next.js.
 *
 * It checks that mock mode is not on in production. If it is, the error thrown
 * here makes the server answer every request with a 500.
 */
export function register() {
  isMockAuthEnabled();
}
