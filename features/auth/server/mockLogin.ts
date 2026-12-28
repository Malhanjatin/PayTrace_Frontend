import "server-only";
import type { Credentials } from "../types";
import type { AuthResult } from "./authResult";

/**
 * Stands in for FastAPI during development. Each fake email produces one
 * outcome, so every message on the page can be tried. The accounts are listed
 * in .env.example.
 *
 * The token is random text and gives access to nothing.
 */
export function mockLogin({ email, password }: Credentials): AuthResult {
  switch (email.toLowerCase()) {
    case "limited@paytrace.test":
      return { ok: false, error: "rate_limited" };
    case "down@paytrace.test":
      return { ok: false, error: "unavailable" };
    case "demo@paytrace.test":
      if (password === "paytrace-demo") {
        return { ok: true, token: `mock.${crypto.randomUUID()}`, expiresIn: 3600 };
      }
      // A wrong password for the demo account falls through to the 401 below.
  }
  return { ok: false, error: "invalid_credentials" };
}
