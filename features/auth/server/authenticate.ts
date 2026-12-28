import "server-only";
import { isMockAuthEnabled } from "@/config/env";
import type { Credentials } from "../types";
import type { AuthResult } from "./authResult";
import { fastApiLogin } from "./fastApiLogin";
import { mockLogin } from "./mockLogin";

/**
 * Decides who checks the login: the mock when MOCK_AUTH=true, FastAPI otherwise.
 * This is the only place that makes that choice.
 *
 * @returns The token, or the reason the login was refused.
 * @throws AppError if the setup is wrong or FastAPI does not work properly.
 */
export async function authenticate(credentials: Credentials): Promise<AuthResult> {
  return isMockAuthEnabled() ? mockLogin(credentials) : fastApiLogin(credentials);
}
