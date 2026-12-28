import "server-only";
import type { Credentials } from "../types";

/** Upper limits, so nobody can make the server pass on huge values. */
const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 1024;

/**
 * Reads the email and password from a request. The browser has already checked
 * them, but anyone can call this address directly, so they are checked again.
 *
 * Spaces around the email are removed. The password is kept exactly as typed.
 *
 * @returns The credentials, or null if the request is malformed.
 */
export async function parseCredentials(request: Request): Promise<Credentials | null> {
  // Accepting only JSON stops other websites from posting a plain form here.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;

  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) return null;

  const { email, password } = body as Record<string, unknown>;
  if (typeof email !== "string" || typeof password !== "string") return null;

  const trimmedEmail = email.trim();
  if (!trimmedEmail || trimmedEmail.length > MAX_EMAIL_LENGTH) return null;
  if (!password || password.length > MAX_PASSWORD_LENGTH) return null;
  return { email: trimmedEmail, password };
}
