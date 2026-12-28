import "server-only";
import type { LoginError } from "../types";

/**
 * What both fastApiLogin and mockLogin return, so the rest of the code does not
 * need to know which one ran. expiresIn is in seconds.
 * The token must stay on the server.
 */
export type AuthResult =
  | { ok: true; token: string; expiresIn: number }
  | { ok: false; error: LoginError };
