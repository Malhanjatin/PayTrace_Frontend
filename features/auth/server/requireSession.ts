import "server-only";
import { redirect } from "next/navigation";
import { isMockAuthEnabled } from "@/config/env";
import { AppError } from "@/lib/AppError";
import { getPrivate } from "@/lib/getPrivate";
import { getSessionToken } from "@/lib/sessionCookie";
import type { Session } from "../types";

/**
 * Makes sure someone is signed in, and says who. Call it first in every private
 * page, route handler and server action. A layout is not enough, because Next.js
 * does not run a layout again when moving between its pages.
 *
 * Without a valid session the user is sent to /login and nothing after this runs.
 *
 * @returns The signed-in user and their company, as told by FastAPI.
 * @throws AppError if FastAPI does not work properly. The page is then not shown.
 */
export async function requireSession(): Promise<Session> {
  const session = isMockAuthEnabled() ? await readMockSession() : await readSession();
  if (!session) redirect("/login");
  return session;
}

/**
 * Asks FastAPI who the token belongs to, so an expired or invented token is refused.
 *
 * GET /api/v1/auth/me is an assumption. FastAPI is not ready, so its path and
 * answer must be confirmed. Until it exists, real logins cannot open /dashboard.
 *
 * @returns The session, or null if the token is missing or refused.
 */
async function readSession(): Promise<Session | null> {
  const result = await getPrivate("/api/v1/auth/me");
  if (result.status === "unauthenticated") return null;
  if (result.status === "not_found") {
    throw new AppError("FASTAPI_BAD_STATUS", "Session endpoint was not found.");
  }

  const { email, company_name: companyName } = (result.data ?? {}) as Record<string, unknown>;
  if (typeof email !== "string" || typeof companyName !== "string") {
    throw new AppError("FASTAPI_BAD_RESPONSE", "Expected { email, company_name }.");
  }
  return { email, companyName };
}

/** The fake account's session in mock mode. Development only. */
async function readMockSession(): Promise<Session | null> {
  const token = await getSessionToken();
  return token?.startsWith("mock.") ? { email: "demo@paytrace.test", companyName: "Demo company" } : null;
}
