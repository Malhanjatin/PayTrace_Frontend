import "server-only";
import { isIP } from "node:net";

/**
 * Finds the visitor's IP address, so FastAPI can limit logins per visitor.
 *
 * X-Forwarded-For is a list. Each server adds the address it saw to the end, and
 * a visitor can write anything at the start. Only the last entry is used, which
 * our own load balancer adds.
 *
 * This is right for exactly one load balancer. With none, a visitor can choose
 * the last entry. With two, it is the address of the first load balancer.
 * README.md explains this under "The visitor's address".
 *
 * @returns The address, or null if the last entry is not a valid one.
 */
export function getClientAddress(headers: Headers): string | null {
  const address = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
  return isIP(address) ? address : null;
}
