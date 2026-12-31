/**
 * Company isolation against the made-up FastAPI: NOT PROVEN for the real one.
 *
 * What this does prove is our half: each request carries only that user's token,
 * never a tenant id, and a 404 or 403 gives no data.
 */
import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, mock, test } from "node:test";
import nextHeaders from "next/headers";
import { getPrivate } from "@/lib/getPrivate";
import { createMockFastApi } from "../support/mockFastApi.cjs";

const { server, requests } = createMockFastApi();
let cookie: string | undefined;
let tokenA = "";
let tokenB = "";

/** Signs in to the made-up FastAPI and returns the token. */
async function signIn(email: string): Promise<string> {
  const response = await fetch(`${process.env.API_URL}/api/v1/auth/login`, {
    method: "POST",
    body: JSON.stringify({ email, password: "made up password" }),
  });
  return ((await response.json()) as { access_token: string }).access_token;
}

before(async () => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  process.env.API_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  tokenA = await signIn("ana@shop-a.test");
  tokenB = await signIn("ben@shop-b.test");
  // Next.js provides cookies() only during a real request, so a fake one stands in.
  mock.method(nextHeaders, "cookies", async () => ({ get: () => (cookie ? { value: cookie } : undefined) }));
});
beforeEach(() => {
  requests.length = 0;
});
after(() => server.close());

for (const kind of ["orders", "reports"] as const) {
  test(`Shop A reads its own ${kind}`, async () => {
    cookie = tokenA;
    const result = await getPrivate(`/api/v1/${kind}/A-1001`);
    assert.equal(result.status, "ok");
    assert.match(JSON.stringify(result), /Shop A private/);
  });

  test(`Shop B gets not found for Shop A ${kind}`, async () => {
    cookie = tokenB;
    assert.deepEqual(await getPrivate(`/api/v1/${kind}/A-1001`), { status: "not_found" });
  });
}

test("nothing is sent without a token", async () => {
  cookie = undefined;
  assert.deepEqual(await getPrivate("/api/v1/orders/A-1001"), { status: "unauthenticated" });
  assert.equal(requests.length, 0);
});

test("a token FastAPI refuses counts as signed out", async () => {
  cookie = "invented";
  assert.deepEqual(await getPrivate("/api/v1/orders/A-1001"), { status: "unauthenticated" });
});

test("only the token says who is asking", async () => {
  cookie = tokenB;
  await getPrivate("/api/v1/orders/B-2001");
  assert.equal(requests.length, 1);
  assert.equal(requests[0]?.headers.authorization, `Bearer ${tokenB}`);
  assert.doesNotMatch(JSON.stringify(requests[0]), /tenant|x-paytrace/i);
});

for (const path of [
  "/api/v1/orders/A-1001?tenant_id=a",
  "/api/v1/orders/../reports/A-1001",
  "/api/v1/orders/%2e%2e/reports",
  "/api/v1//evil.example",
  "/api/v1/orders/A-1001#x",
  "/api/v1/orders/A-1001\n",
] as const) {
  test(`never sends the path ${JSON.stringify(path)}`, async () => {
    cookie = tokenA;
    assert.deepEqual(await getPrivate(path), { status: "not_found" });
    assert.equal(requests.length, 0);
  });
}
