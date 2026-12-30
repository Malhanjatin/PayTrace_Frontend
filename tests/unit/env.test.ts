import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { isMockAuthEnabled } from "@/config/env";

const original = { ...process.env };
afterEach(() => {
  process.env = { ...original };
});

test("mock mode throws in production", () => {
  Object.assign(process.env, { MOCK_AUTH: "true", NODE_ENV: "production" });
  assert.throws(isMockAuthEnabled, /CONFIG_MOCK_IN_PRODUCTION/);
});

test("mock mode is on only for the exact text true", () => {
  Object.assign(process.env, { NODE_ENV: "development" });
  for (const value of ["", "false", "TRUE", "1"]) {
    process.env.MOCK_AUTH = value;
    assert.equal(isMockAuthEnabled(), false);
  }
  process.env.MOCK_AUTH = "true";
  assert.equal(isMockAuthEnabled(), true);
});
