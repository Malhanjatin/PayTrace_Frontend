import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

const PAGES = {
  "/dashboard": "3 payments arrived.",
  "/payments": "Every payment,",
  "/investigations": "Ask about one order,",
  "/investigations/ORD-10245": "ORD-10245 was paid, but",
};
const ADMIN_PAGES = { "/mapping": "Tell PayTrace", "/connection": "Connected, and" };
const ADMIN = "admin@shop-a.test";
const MEMBER = "ana@shop-a.test";

for (const path of Object.keys({ ...PAGES, ...ADMIN_PAGES })) {
  test(`${path} sends logged-out users to /login`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe("/login");
    expect(await response.text()).not.toMatch(/Sample data|₹|never updated|Schema mapping|read-only/);
  });
}

test("an admin opens every page from the menu, without errors", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) problems.push(message.text());
  });
  await signIn(page, ADMIN);
  const menu = page.getByRole("navigation", { name: "Main" });
  await expect(menu.getByRole("link")).toHaveText([
    "Overview",
    "Payments",
    "Investigations",
    "Schema mapping",
    "Connection",
  ]);
  for (const link of await menu.getByRole("link").all()) {
    await link.click();
    await expect(page).toHaveURL((await link.getAttribute("href"))!);
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(menu.locator("[aria-current]")).toHaveCount(1);
    await expect(page.locator("header").getByText("Sample data")).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
  }
  for (const [path, heading] of Object.entries({ ...PAGES, ...ADMIN_PAGES })) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
  }
  await page.goto("/investigations/ORD-10245");
  await expect(menu.locator("[aria-current]")).toHaveText("Investigations");
  expect(problems).toEqual([]);
});

for (const email of [MEMBER, "odd-role@shop-a.test"]) {
  test(`${email} is a member and cannot open admin pages`, async ({ page }) => {
    await signIn(page, email);
    const menu = page.getByRole("navigation", { name: "Main" });
    await expect(menu.getByRole("link")).toHaveText(["Overview", "Payments", "Investigations"]);
    for (const [path, heading] of Object.entries(PAGES)) {
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
    }
    for (const path of Object.keys(ADMIN_PAGES)) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
      await expect(page).toHaveTitle("Page not found | PayTrace");
      expect(await response?.text()).not.toMatch(/read-only|paytrace_reader|customer_orders/);
    }
  });
}

test("only ORD-10245 has a report", async ({ page }) => {
  await signIn(page, MEMBER);
  for (const id of ["ORD-10238", "ord-10245", "constructor", "%2e%2e%2fmapping"]) {
    expect((await page.goto(`/investigations/${id}`))?.status(), id).toBe(404);
  }
});

test("the company in the sample text is the user's own", async ({ page }) => {
  await signIn(page, "ben@shop-b.test");
  for (const path of Object.keys(PAGES)) {
    await page.goto(path);
    expect(await page.content()).not.toContain("Shop A");
  }
});

test("the menu opens from a button on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await signIn(page, MEMBER);
  const menu = page.getByRole("navigation", { name: "Main" });
  await expect(menu.getByRole("link", { name: "Payments" })).toBeHidden();
  await menu.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(menu.getByRole("button", { name: "Open menu" })).toBeFocused();
  await page.keyboard.press("Enter");
  await menu.getByRole("link", { name: "Payments" }).click();
  await expect(page).toHaveURL("/payments");
  await expect(menu.getByRole("link", { name: "Payments" })).toBeHidden();
});

for (const width of [320, 360, 768, 1280, 1440]) {
  test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await signIn(page, ADMIN);
    for (const path of Object.keys({ ...PAGES, ...ADMIN_PAGES })) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width);
    }
  });
}
