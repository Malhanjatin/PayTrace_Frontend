import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { expect, test } from "@playwright/test";
import { createMockFastApi } from "../support/mockFastApi.cjs";
import { TEST_PROXY_SECRET } from "../support/proxySecret";
import { startApp } from "../support/startApp";
import { PASSWORD } from "./helpers";

/** Its own app and made-up FastAPI, so the test can read the log and every request. */
const APP = "http://localhost:3197";
const { server: api, requests } = createMockFastApi();
let app: ReturnType<typeof startApp>;
/** Everything the app answered, headers included. */
let answers = "";

test.beforeAll(async () => {
  api.listen(0, "127.0.0.1");
  await once(api, "listening");
  app = startApp(3197, {
    API_URL: `http://127.0.0.1:${(api.address() as AddressInfo).port}`,
    MOCK_AUTH: "false",
    FRONTEND_PROXY_SECRET: TEST_PROXY_SECRET,
  });
  await expect.poll(() => fetch(`${APP}/login`).then((response) => response.status, () => 0)).toBe(200);
});
test.afterAll(() => {
  app.server.kill();
  api.close();
});
test.beforeEach(() => {
  requests.length = 0;
});

/** Sends a login as a visitor with this X-Forwarded-For, and remembers the answer. */
async function login(forwardedFor: string, email = "ana@shop-a.test") {
  const response = await fetch(`${APP}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: APP, "X-Forwarded-For": forwardedFor },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  answers += JSON.stringify([...response.headers]) + (await response.text());
  return response;
}

test("the last address is sent with the secret, and only with the login", async () => {
  const response = await login("1.2.3.4, 203.0.113.5");
  expect(response.status).toBe(200);
  const cookie = response.headers.get("set-cookie")?.split(";")[0] ?? "";
  const dashboard = await fetch(`${APP}/dashboard`, {
    headers: { Cookie: cookie, "X-Forwarded-For": "1.2.3.4, 203.0.113.5" },
  });
  const page = await dashboard.text();
  answers += JSON.stringify([...dashboard.headers]) + page;
  expect(page).toContain("Shop A");

  expect(requests.map(({ url }) => url)).toEqual(["/api/v1/auth/login", "/api/v1/auth/me"]);
  expect(requests[0]?.headers).toMatchObject({
    "x-paytrace-client-ip": "203.0.113.5",
    "x-paytrace-proxy-secret": TEST_PROXY_SECRET,
  });
  expect(JSON.stringify(requests[1])).not.toMatch(/x-paytrace|203\.0\.113\.5/i);
  expect(JSON.stringify(requests[1])).not.toContain(TEST_PROXY_SECRET);
});

for (const value of ["203.0.113.5, not-an-address", ""]) {
  test(`X-Forwarded-For "${value}" sends neither header, and the login works`, async () => {
    expect((await login(value)).status).toBe(200);
    expect(JSON.stringify(requests[0]?.headers)).not.toMatch(/x-paytrace/i);
  });
}

test("a visitor cannot set the two headers", async () => {
  await fetch(`${APP}/api/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: APP,
      "X-Forwarded-For": "invalid",
      "X-PayTrace-Client-IP": "1.2.3.4",
      "X-PayTrace-Proxy-Secret": "guess",
    },
    body: JSON.stringify({ email: "ana@shop-a.test", password: PASSWORD }),
  });
  expect(JSON.stringify(requests[0]?.headers)).not.toMatch(/x-paytrace/i);
});

test("the secret is in no answer and no log", async () => {
  expect((await login("203.0.113.5", "nobody@shop-a.test")).status).toBe(401);
  expect((await login("203.0.113.5", "crash@shop-a.test")).status).toBe(503);
  // Proves that the log and the answers were really collected.
  expect(app.readLog()).toContain("FASTAPI_BAD_STATUS");
  expect(answers).toContain("unavailable");
  for (const text of [app.readLog(), answers]) {
    expect(text).not.toContain(TEST_PROXY_SECRET);
    expect(text).not.toContain(PASSWORD);
  }
});
