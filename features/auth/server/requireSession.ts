import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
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
 * The layout and the page both need it. cache() makes them share one answer, for this
 * one request only, so nothing is kept for another request or user.
 *
 * @returns The signed-in user and their company, as told by FastAPI.
 * @throws AppError if FastAPI does not work properly. The page is then not shown.
 */
export const requireSession = cache(async (): Promise<Session> => {
  const session = isMockAuthEnabled() ? await readMockSession() : await readSession();
  if (!session) redirect("/login");
  return session;
});

/**
 * Lets only admins continue. Everyone else gets "Page not found", the same as for
 * an address that does not exist. Use it right after requireSession.
 *
 * @returns The same session, so a page can write requireAdmin(await requireSession()).
 */
export function requireAdmin(session: Session): Session {
  if (session.role !== "admin") notFound();
  return session;
}

/**
 * Asks FastAPI who the token belongs to, so an expired or invented token is refused.
 *
 * GET /api/v1/auth/me answers { email, company_name }, or 401 for a missing,
 * invalid, expired or cancelled token. It does not send a role yet. Everyone is a
 * member unless it sends exactly "admin", so a missing or unknown role opens nothing.
 *
 * @returns The session, or null if the token is missing or refused.
 */
async function readSession(): Promise<Session | null> {
  const result = await getPrivate("/api/v1/auth/me");
  if (result.status === "unauthenticated") return null;
  if (result.status === "not_found") {
    throw new AppError("FASTAPI_BAD_STATUS", "Session endpoint was not found.");
  }

  const { email, company_name: companyName, role } = (result.data ?? {}) as Record<string, unknown>;
  if (typeof email !== "string" || typeof companyName !== "string") {
    throw new AppError("FASTAPI_BAD_RESPONSE", "Expected { email, company_name }.");
  }
  return { email, companyName, role: role === "admin" ? "admin" : "member" };
}

/** The fake accounts' session in mock mode. Development only. mockLogin puts the role in the token. */
async function readMockSession(): Promise<Session | null> {
  const token = await getSessionToken();
  if (token?.startsWith("mock.admin.")) return { email: "demo@paytrace.test", companyName: "Shop A", role: "admin" };
  if (token?.startsWith("mock.member.")) return { email: "member@paytrace.test", companyName: "Shop A", role: "member" };
  return null;
}
