import "server-only";
import { AppError } from "./AppError";
import { callFastApi } from "./callFastApi";
import { getSessionToken } from "./sessionCookie";

/**
 * - ok: the data, exactly as FastAPI sent it. Check its shape before using it.
 * - unauthenticated: no token, or FastAPI refused it. Send the user to /login.
 * - not_found: it does not exist, or it belongs to another company.
 */
export type PrivateResult =
  | { status: "ok"; data: unknown }
  | { status: "unauthenticated" }
  | { status: "not_found" };

/** Words, numbers, "-" and "_" between slashes. No "..", "?", "%" or empty parts. */
const SAFE_PATH = /^\/api\/v1(?:\/[\w-]+)+$/;

/**
 * Reads private data from FastAPI as the signed-in user.
 *
 * FastAPI decides what the user may see from the token alone. There is no way to
 * send a tenant id here: the path may not contain a query, and the caller cannot
 * add headers.
 *
 * A path can contain an id from the page address, such as an order number. One
 * with unexpected characters counts as not found, so it cannot reach another
 * part of FastAPI.
 *
 * @param path Path such as "/api/v1/orders/A-1001".
 * @throws AppError FASTAPI_BAD_STATUS for any status other than 200, 401, 403 and 404.
 * @throws AppError FASTAPI_BAD_RESPONSE if a 200 answer is not JSON.
 * @throws AppError from callFastApi if no answer arrives at all.
 */
export async function getPrivate(path: `/api/v1/${string}`): Promise<PrivateResult> {
  const token = await getSessionToken();
  if (!token) return { status: "unauthenticated" };
  if (!SAFE_PATH.test(path)) return { status: "not_found" };

  const response = await callFastApi(path, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) return { status: "unauthenticated" };
  // 403 becomes "not found", so nobody can learn that another company's order exists.
  if (response.status === 403 || response.status === 404) return { status: "not_found" };
  if (response.status !== 200) {
    throw new AppError("FASTAPI_BAD_STATUS", `Private endpoint answered ${response.status}.`);
  }

  const data: unknown = await response.json().catch(() => {
    throw new AppError("FASTAPI_BAD_RESPONSE", "Expected JSON.");
  });
  return { status: "ok", data };
}
