/** Types shared by the browser and server halves of the auth feature. */

/** What the user types into the form. */
export type Credentials = { email: string; password: string };

/** The reasons POST /api/login can give for refusing a login. */
export type LoginError =
  | "forbidden_origin"
  | "invalid_request"
  | "invalid_credentials"
  | "rate_limited"
  | "unavailable";

/** Who is signed in. Both values come from FastAPI, so show them only as plain text. */
export type Session = { email: string; companyName: string };
