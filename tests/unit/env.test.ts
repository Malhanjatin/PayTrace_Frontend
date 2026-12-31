import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { getFrontendProxySecret, isMockAuthEnabled } from "@/config/env";
import { TEST_PROXY_SECRET } from "../support/proxySecret";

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

test("the proxy secret is required in production and optional in development", () => {
  delete process.env.FRONTEND_PROXY_SECRET;
  Object.assign(process.env, { NODE_ENV: "production" });
  assert.throws(getFrontendProxySecret, /CONFIG_PROXY_SECRET_MISSING/);
  Object.assign(process.env, { NODE_ENV: "development" });
  assert.equal(getFrontendProxySecret(), null);
});

test("the proxy secret needs 32 characters, and the error does not show it", () => {
  for (const value of ["x".repeat(31), `${"x".repeat(32)} y`]) {
    process.env.FRONTEND_PROXY_SECRET = value;
    assert.throws(getFrontendProxySecret, (error: Error) => {
      assert.match(error.message, /CONFIG_PROXY_SECRET_INVALID/);
      return !error.message.includes(value);
    });
  }
  process.env.FRONTEND_PROXY_SECRET = TEST_PROXY_SECRET;
  assert.equal(getFrontendProxySecret(), TEST_PROXY_SECRET);
});
