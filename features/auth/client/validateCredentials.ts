import type { Credentials } from "../types";

/** The message under each field. A field with no entry is fine. */
export type FieldErrors = { email?: string; password?: string };

/**
 * Checks the fields in the browser before anything is sent.
 *
 * The email check is loose on purpose: something, "@", something, ".", something.
 * It catches typing mistakes. FastAPI decides whether the account exists.
 *
 * @returns The messages to show. An empty object means both fields are fine.
 */
export function validateCredentials({ email, password }: Credentials): FieldErrors {
  const errors: FieldErrors = {};
  if (!email) errors.email = "Enter your work email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email, like name@company.com.";
  }
  if (!password) errors.password = "Enter your password.";
  return errors;
}
