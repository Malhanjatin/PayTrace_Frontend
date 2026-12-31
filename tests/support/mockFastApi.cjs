/* eslint-disable @typescript-eslint/no-require-imports -- Both test runners can load this format. */

/**
 * A made-up FastAPI for the tests, with two shops. All of its data is invented.
 * Login and /auth/me answer like the real one, except for the role: the real one
 * does not send it yet. It has no orders or reports either, so those are a guess.
 *
 * It decides who may see an order by the token, which is how the real FastAPI
 * must work. It cannot prove that the real one does.
 *
 *   node tests/support/mockFastApi.cjs <port> [address]
 */
const { randomBytes } = require("node:crypto");
const { createServer } = require("node:http");

/** Every account uses this password. It opens nothing but this file. */
const PASSWORD = "made up password";

/** What a careless backend could send with an error. None of it may reach the browser. */
const INTERNAL_DETAILS =
  'Traceback: File "/srv/fastapi/db.py", SELECT * FROM payments, postgres.internal.example:5432';

const ACCOUNTS = {
  "ana@shop-a.test": { shop: "a", company_name: "Shop A" },
  "admin@shop-a.test": { shop: "a", company_name: "Shop A", role: "admin" },
  "odd-role@shop-a.test": { shop: "a", company_name: "Shop A", role: "Administrator" },
  "ben@shop-b.test": { shop: "b", company_name: "Shop B" },
  "script@hostile.test": { shop: "c", company_name: "<script>alert(1)</script>" },
  "image@hostile.test": { shop: "d", company_name: "<img src=x onerror=alert(1)>" },
  "broken@shop-a.test": { shop: "a", company_name: "Shop A", broken: true },
};

/** Private data by path, and the shop that owns it. */
const PRIVATE_DATA = {
  "/api/v1/orders/A-1001": { shop: "a", body: { id: "A-1001", webhook_error: "Shop A private error" } },
  "/api/v1/reports/A-1001": { shop: "a", body: { order_id: "A-1001", text: "Shop A private report" } },
  "/api/v1/orders/B-2001": { shop: "b", body: { id: "B-2001", webhook_error: "Shop B private error" } },
};

/** Collects a request body as text. */
async function readBody(request) {
  let text = "";
  for await (const chunk of request) text += chunk;
  return text;
}

/**
 * Creates the server without starting it.
 *
 * @returns The server, and "requests": every request it received, for tests to inspect.
 */
function createMockFastApi() {
  const sessions = new Map();
  const requests = [];

  /** Works out the status and body for one request. */
  async function answer(request) {
    const { method, url, headers } = request;
    requests.push({ method, url, headers });

    if (method === "POST" && url === "/api/v1/auth/login") {
      const { email, password, ...others } = JSON.parse(await readBody(request));
      if (Object.keys(others).length > 0) return [422, { error: "invalid_request" }];
      if (email === "refused@shop-a.test") return [422, { error: "invalid_request" }];
      if (email === "limited@shop-a.test") return [429, { error: "too_many_attempts" }];
      if (email === "busy@shop-a.test") return [503, { error: "busy" }];
      if (email === "crash@shop-a.test") return [500, { detail: INTERNAL_DETAILS }];
      const account = ACCOUNTS[email];
      if (!account || password !== PASSWORD) return [401, { error: "invalid_credentials" }];
      // 43 characters, like the real token
      const id = randomBytes(32).toString("base64url");
      sessions.set(id, { ...account, email });
      return [200, { access_token: id, expires_in: 28800 }];
    }

    if (method !== "GET") return [405, { error: "method_not_allowed" }];
    const session = sessions.get(headers.authorization?.replace(/^Bearer /, ""));
    if (!session) return [401, { error: "unauthorized" }];
    if (url === "/api/v1/auth/me") {
      if (session.broken) return [500, { detail: INTERNAL_DETAILS }];
      return [200, { email: session.email, company_name: session.company_name, role: session.role }];
    }
    const item = PRIVATE_DATA[url];
    return item?.shop === session.shop ? [200, item.body] : [404, { error: "not_found" }];
  }

  const server = createServer(async (request, response) => {
    if (request.url === "/ready") return response.end("ready");
    const [status, body] = await answer(request);
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(body));
  });
  return { server, requests };
}

module.exports = { createMockFastApi };

// True when this file is started by itself and not loaded by a test.
if (require.main === module) {
  createMockFastApi().server.listen(Number(process.argv[2]), process.argv[3] ?? "127.0.0.1");
}
