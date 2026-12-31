import { expect, test } from "@playwright/test";
import { clickSignOut, PASSWORD, signIn, signOut, waitForSessionGuard, watchSessionGuard } from "./helpers";

const COOKIE = "paytrace_session";

test("page JavaScript and browser storage never have the token", async ({ page, context }) => {
  const bodies: Promise<string>[] = [];
  page.on("response", (response) => bodies.push(response.text().catch(() => "")));
  await signIn(page, "ana@shop-a.test");

  const cookie = (await context.cookies()).find(({ name }) => name === COOKIE);
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax" });
  // Fails if the cookie is empty, because then the checks below would prove nothing.
  expect(cookie?.value.length).toBeGreaterThan(20);

  const visible = await page.evaluate(async () =>
    JSON.stringify([
      document.cookie,
      { ...localStorage },
      { ...sessionStorage },
      await indexedDB.databases(),
      await caches.keys(),
      document.documentElement.outerHTML,
      location.href,
    ]),
  );
  expect(visible).not.toContain(cookie?.value);
  expect(visible).not.toContain(COOKIE);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect((await Promise.all(bodies)).join("\n")).not.toContain(cookie?.value);
});

test("private pages refuse logged-out users", async ({ page, request }) => {
  const response = await request.get("/dashboard", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe("/login");
  expect(await response.text()).not.toContain("Signed in to");

  await page.goto("/dashboard");
  await expect(page).toHaveURL("/login");
});

test("an invented or expired token is refused", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: COOKIE, value: "invented-value", url: baseURL }]);
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/login");
});

test("mock-mode tokens do not work in production", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: COOKIE, value: "mock.anything", url: baseURL }]);
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/login");
});

test("Shop B sees nothing from Shop A after a change of user", async ({ page, context }) => {
  await signIn(page, "ana@shop-a.test");
  await expect(page.getByText("Signed in to Shop A")).toBeVisible();
  // A second history entry, so Back has a Shop A page to return to.
  await page.goto("/dashboard?visit=2");
  await expect(page.getByText("Signed in to Shop A")).toBeVisible();

  await signOut(page);
  expect((await context.cookies()).filter(({ name }) => name === COOKIE)).toEqual([]);
  await page.goBack();
  await expect(page).toHaveURL("/login");
  await expect(page.getByText("Shop A")).toHaveCount(0);

  await signIn(page, "ben@shop-b.test");
  await expect(page.getByText("Signed in to Shop B")).toBeVisible();
  for (let step = 0; step < 2; step += 1) {
    await page.goBack();
    await page.waitForLoadState();
    await expect(page.getByText(/Shop A|ana@/)).toHaveCount(0);
    expect(await page.content()).not.toMatch(/Shop A|ana@/);
  }
});

test("signing out in one tab updates the others", async ({ page, context }) => {
  await signIn(page, "ana@shop-a.test");
  const other = await context.newPage();
  await watchSessionGuard(other);
  await other.goto("/dashboard");
  await expect(other.getByText("Signed in to Shop A")).toBeVisible();
  await waitForSessionGuard(other);
  await signOut(page);
  await expect(other).toHaveURL("/login");
});

test("a page restored from memory is loaded again", async ({ page }) => {
  await watchSessionGuard(page);
  await signIn(page, "ana@shop-a.test");
  await waitForSessionGuard(page);
  const reloaded = page.waitForEvent("load");
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await reloaded;
});

test("a failed sign out says so", async ({ page }) => {
  await signIn(page, "ana@shop-a.test");
  await page.route("/api/logout", (route) => route.abort());
  await clickSignOut(page);
  await expect(page.getByText("You are still signed in. Try again.")).toBeVisible();
});

test("a wrong email and a wrong password look the same", async ({ request, baseURL }) => {
  const answers = [];
  for (const email of ["ana@shop-a.test", "nobody@shop-a.test"]) {
    const response = await request.post("/api/login", {
      headers: { Origin: baseURL! },
      data: { email, password: `not the ${PASSWORD}` },
    });
    answers.push([response.status(), await response.text()]);
  }
  expect(answers[0]).toEqual([401, '{"error":"invalid_credentials"}']);
  expect(answers[1]).toEqual(answers[0]);
});

// eslint-disable-next-line no-script-url -- An unsafe address is what this test is about.
for (const next of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)"]) {
  test(`/login?next=${next} stays in the app`, async ({ page }) => {
    const outside: string[] = [];
    page.on("request", (request) => {
      if (new URL(request.url()).hostname !== "localhost") outside.push(request.url());
    });
    await signIn(page, "ana@shop-a.test", `/login?next=${encodeURIComponent(next)}`);
    await expect(page).toHaveURL("/dashboard");
    expect(outside).toEqual([]);
  });
}
