/** Every code is listed in README.md with its likely cause and the file to open. */
export type ErrorCode =
  | "CONFIG_MOCK_IN_PRODUCTION"
  | "CONFIG_API_URL_MISSING"
  | "CONFIG_PROXY_SECRET_MISSING"
  | "CONFIG_PROXY_SECRET_INVALID"
  | "CONFIG_SAMPLE_DATA_OFF"
  | "FASTAPI_UNREACHABLE"
  | "FASTAPI_TIMEOUT"
  | "FASTAPI_BAD_STATUS"
  | "FASTAPI_BAD_RESPONSE";

/**
 * A failure on our side, such as bad setup or FastAPI being down. It is not used
 * for a wrong password, which is a normal answer and not a failure.
 */
export class AppError extends Error {
  readonly code: ErrorCode;

  /**
   * @param code Which part broke. Also placed at the start of the message.
   * @param message What happened, in plain words. It is written to the server
   *   log, so never include a password, token or other user input.
   */
  constructor(code: ErrorCode, message: string) {
    super(`${code}: ${message}`);
    this.name = "AppError";
    this.code = code;
  }
}
