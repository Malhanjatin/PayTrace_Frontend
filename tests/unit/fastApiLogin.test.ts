import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import { fastApiLogin } from "@/features/auth/server/fastApiLogin";
import { createMockFastApi } from "../support/mockFastApi.cjs";
import { TEST_PROXY_SECRET } from "../support/proxySecret";

const { server, requests } = createMockFastApi();
const ANA = { email: "ana@shop-a.test", password: "made up password" };

before(async () => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  process.env.API_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
beforeEach(() => {
  requests.length = 0;
  process.env.FRONTEND_PROXY_SECRET = TEST_PROXY_SECRET;
});
after(() => server.close());

/** Returns the two visitor headers of the last request. */
function sentHeaders() {
  const headers = requests.at(-1)?.headers;
  return [headers?.["x-paytrace-client-ip"], headers?.["x-paytrace-proxy-secret"]];
}

test("sends the address with the secret", async () => {
  assert.equal((await fastApiLogin(ANA, "203.0.113.5")).ok, true);
  assert.deepEqual(sentHeaders(), ["203.0.113.5", TEST_PROXY_SECRET]);
});

test("without an address it sends neither, and the login works", async () => {
  assert.equal((await fastApiLogin(ANA, null)).ok, true);
  assert.deepEqual(sentHeaders(), [undefined, undefined]);
});

test("without the secret it sends neither, and the login works", async () => {
  delete process.env.FRONTEND_PROXY_SECRET;
  assert.equal((await fastApiLogin(ANA, "203.0.113.5")).ok, true);
  assert.deepEqual(sentHeaders(), [undefined, undefined]);
});

test("turns each refusal of FastAPI into the right result", async () => {
  /** Signs in with an email that makes the made-up FastAPI refuse in one way. */
  const login = (email: string) => fastApiLogin({ ...ANA, email }, null);
  assert.deepEqual(await login("nobody@shop-a.test"), { ok: false, error: "invalid_credentials" });
  assert.deepEqual(await login("refused@shop-a.test"), { ok: false, error: "invalid_credentials" });
  assert.deepEqual(await login("limited@shop-a.test"), { ok: false, error: "rate_limited" });
  await assert.rejects(login("busy@shop-a.test"), /FASTAPI_BAD_STATUS/);
  await assert.rejects(login("crash@shop-a.test"), /FASTAPI_BAD_STATUS/);
});
