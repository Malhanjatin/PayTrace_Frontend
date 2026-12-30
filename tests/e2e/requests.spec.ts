import { expect, test } from "@playwright/test";
import { HOSTILE_TEXTS } from "../support/hostileText";
import { PASSWORD, signIn } from "./helpers";

const FOREIGN_ORIGINS = { missing: undefined, foreign: "https://evil.example", "text null": "null" };

for (const [name, origin] of Object.entries(FOREIGN_ORIGINS)) {
  for (const path of ["/api/login", "/api/logout", "/dashboard"]) {
    test(`POST ${path} with ${name} Origin is refused`, async ({ request }) => {
      const response = await request.post(path, {
        headers: origin ? { Origin: origin } : {},
        data: { email: "ana@shop-a.test", password: PASSWORD },
      });
      expect(response.status()).toBe(403);
      expect(response.headers()["set-cookie"]).toBeUndefined();
    });
  }
}

test("the same login works with our own Origin", async ({ request, baseURL }) => {
  const response = await request.post("/api/login", {
    headers: { Origin: baseURL! },
    data: { email: "ana@shop-a.test", password: PASSWORD },
  });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
});

test("GET cannot sign in or out", async ({ request }) => {
  for (const path of ["/api/login", "/api/logout"]) {
    expect((await request.get(path)).status()).toBe(405);
  }
});

for (const path of ["/login", "/dashboard", "/api/login", "/nowhere", "/icon.svg"]) {
  test(`security headers on ${path}`, async ({ request }) => {
    const headers = (await request.get(path, { maxRedirects: 0 })).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("same-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["strict-transport-security"]).toMatch(/max-age=\d{8}/);
    expect(headers["x-powered-by"]).toBeUndefined();
    if (path !== "/icon.svg") expect(headers["cache-control"]).toContain("no-store");

    const policy = headers["content-security-policy"];
    expect(policy).toContain("default-src 'self'");
    expect(policy).toMatch(/script-src 'self' 'nonce-[^']{20,}' 'strict-dynamic'/);
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toMatch(/unsafe-/);
  });
}

test("the nonce is new for every request", async ({ request }) => {
  const nonces = [];
  for (let visit = 0; visit < 2; visit += 1) {
    const policy = (await request.get("/login")).headers()["content-security-policy"];
    nonces.push(policy?.match(/'nonce-([^']+)'/)?.[1]);
  }
  expect(nonces[0]).toBeTruthy();
  expect(nonces[0]).not.toBe(nonces[1]);
});

test("our pages follow the policy, and it blocks an injected script", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  await signIn(page, "ana@shop-a.test");
  expect(problems).toEqual([]);
  await page.goto("/nowhere");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  // The 404 itself is logged as an error. Anything about the policy is a problem.
  expect(problems.filter((text) => text.includes("Content Security Policy"))).toEqual([]);

  const ran = await page.evaluate(() => {
    document.body.insertAdjacentHTML("beforeend", '<img src="x" onerror="window.injected = true">');
    return new Promise((resolve) => setTimeout(() => resolve("injected" in window), 500));
  });
  expect(ran).toBe(false);
  expect(problems.join()).toContain("Content Security Policy");
});

for (const [index, email] of ["script@hostile.test", "image@hostile.test"].entries()) {
  test(`a company named ${HOSTILE_TEXTS[index]} appears as text`, async ({ page }) => {
    let alerted = false;
    page.on("dialog", (dialog) => {
      alerted = true;
      void dialog.dismiss();
    });
    await signIn(page, email);
    await expect(page.getByText(`Signed in to ${HOSTILE_TEXTS[index]}`)).toBeVisible();
    expect(await page.locator("main img, main script").count()).toBe(0);
    expect(alerted).toBe(false);
  });
}

const INTERNAL = /Traceback|SELECT|postgres|fastapi|FASTAPI_|127\.0\.0\.1|node_modules/i;

test("backend errors are never shown", async ({ page, request, baseURL }) => {
  const login = await request.post("/api/login", {
    headers: { Origin: baseURL! },
    data: { email: "crash@shop-a.test", password: PASSWORD },
  });
  expect(login.status()).toBe(503);
  expect(await login.text()).toBe('{"error":"unavailable"}');

  await page.goto("/login");
  await page.getByLabel("Work email").fill("broken@shop-a.test");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  const dashboard = page.waitForResponse((response) => response.url().endsWith("/dashboard"));
  await page.getByRole("button", { name: "Sign in" }).click();
  const response = await dashboard;
  expect(response.status()).toBe(500);
  expect(await response.text()).not.toMatch(INTERNAL);
  await page.waitForLoadState();
  expect(await page.content()).not.toMatch(INTERNAL);
});
