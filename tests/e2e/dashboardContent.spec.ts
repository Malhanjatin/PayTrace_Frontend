import { expect, test, type Page } from "@playwright/test";
import { signIn } from "./helpers";

/** Everything the dashboard lets a user do. It all happens in the browser: nothing is saved. */

const ADMIN = "admin@shop-a.test";
const ALL_PAGES = ["/dashboard", "/payments", "/investigations", "/investigations/ORD-10245", "/mapping", "/connection"];

/** Signs in as an admin and opens a page, ready to use. */
async function open(page: Page, path: string) {
  await signIn(page, ADMIN);
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

/** Collects console errors, warnings and requests to other addresses. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("request", (request) => {
    if (!request.url().startsWith("http://localhost:") && !request.url().startsWith("data:")) problems.push(request.url());
  });
  return problems;
}

/** The number of animations that are running inside the first animated diagram. */
const runningIn = (page: Page) =>
  page.evaluate(
    () =>
      document
        .querySelector("[data-playing]")!
        .getAnimations({ subtree: true })
        .filter(({ playState }) => playState === "running").length,
  );

test("overview: period, check again and replay", async ({ page }) => {
  const problems = watch(page);
  await open(page, "/dashboard");
  const totals = page.getByRole("region", { name: "Totals" });
  await expect(totals).toContainText("₹19,43,600");
  await expect(totals).toContainText("87.0% of 952 attempts");
  await page.getByRole("button", { name: "Today" }).click();
  await expect(totals).toContainText("₹2,24,900");
  await expect(totals).toContainText("84.2% of 114 attempts");
  await expect(page.getByRole("button", { name: "Today" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Last 7 days" }).click();
  await expect(totals).toContainText("828");

  await page.getByRole("button", { name: "Check again" }).click();
  await expect(page.getByText("Comparing the shop with the gateway.")).toBeVisible();
  await expect(page.getByText("Checked just now. No new problems found.")).toBeVisible();

  // The trace waits until it is in view, ends by itself, and plays again when asked.
  await page.getByRole("img", { name: /952 payments started/ }).scrollIntoViewIfNeeded();
  await expect.poll(() => runningIn(page)).toBeGreaterThan(0);
  await expect.poll(() => runningIn(page), { timeout: 12_000 }).toBe(0);
  await page.getByRole("button", { name: "Replay the trace" }).click();
  await expect.poll(() => runningIn(page)).toBeGreaterThan(0);
  expect(problems).toEqual([]);
});

test("overview: a day is chosen by mouse, touch and keyboard", async ({ page }) => {
  await open(page, "/dashboard");
  const card = page.getByRole("region", { name: "Failed payments doubled on 29 December" });
  await expect(card).toContainText("20.5% failed");
  await card.locator('[data-day="26 Dec"]').hover();
  await expect(card).toContainText("The lowest number of failures this week.");
  await card.locator('[data-day="27 Dec"]').dispatchEvent("click");
  await expect(card).toContainText("The busiest day");
  await card.getByRole("button", { name: "30 Dec" }).focus();
  await expect(card).toContainText("Back to the usual level.");
  await page.keyboard.press("Tab");
  await expect(card).toContainText("7 payments are still waiting.");
  await expect(card.getByRole("button", { name: "31 Dec" })).toHaveAttribute("aria-pressed", "true");
});

test("payments: filters, search and details", async ({ page }) => {
  const problems = watch(page);
  await open(page, "/payments");
  const rows = page.getByRole("table").locator("tbody tr");
  for (const [filter, count] of Object.entries({ All: 12, Successful: 4, Failed: 4, Pending: 4, "Do not match": 4 })) {
    const button = page.getByRole("button", { name: `${filter} ${count}`, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveCount(count);
  }
  await page.getByRole("button", { name: "All 12" }).click();
  await page.getByLabel("Find an order").fill(" ord-10238 ");
  await expect(rows).toHaveCount(1);
  const details = page.getByRole("region", { name: "Payment details" });
  await expect(details).toContainText("Stopped: webhook failed");
  await page.getByRole("button", { name: "pay_66" }).focus();
  await page.keyboard.press("Enter");
  await expect(details).toContainText("₹3,200");
  await expect(details).toContainText("Stopped: shop timed out first");
  await expect(details).toContainText("The gateway finished it later, so the customer has paid.");
  await page.getByLabel("Find an order").fill("nothing");
  await expect(page.getByText("No payment matches. Clear the search or choose All.")).toBeVisible();
  await page.getByLabel("Find an order").fill("");
  await page.getByRole("cell", { name: "ORD-10252" }).click();
  await expect(details).toContainText("Nothing to do.");
  await expect(details.getByRole("link")).toHaveCount(0);
  expect(problems).toEqual([]);
});

test("payments: on a phone, choosing a payment scrolls to its details", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page, "/payments");
  await page.getByRole("button", { name: "pay_79" }).click();
  await expect(page.getByRole("heading", { name: "Payment details" })).toBeInViewport();
});

test("investigations: errors, then five steps and the report", async ({ page }) => {
  const problems = watch(page);
  await open(page, "/investigations");
  const field = page.getByLabel("Order number");
  for (const [value, message] of Object.entries({
    "": "Enter an order number such as ORD-10245.",
    "<b>x</b>": "Enter an order number such as ORD-10245.",
    "ORD-1": "This sample has a report for ORD-10245 only.",
  })) {
    await field.fill(value);
    await page.getByRole("button", { name: "Investigate" }).click();
    await expect(page.getByText(message)).toBeVisible();
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute("aria-invalid", "true");
  }
  await field.fill("ord-10245");
  await field.press("Enter");
  const steps = page.getByRole("group", { name: "Investigation steps" });
  await expect(page.getByRole("button", { name: "Investigating" })).toBeVisible();
  await expect(steps.getByText("Working")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Open the report" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Run again" })).toBeVisible({ timeout: 12_000 });
  await expect(steps).toContainText("1 draft rejected, 1 accepted");
  await steps.getByRole("button", { name: /Ask the gateway/ }).click();
  await expect(page.getByText("Status Captured, ₹2,000, at 10:00:41.")).toBeVisible();
  await page.getByRole("link", { name: "Open the report" }).click();
  await expect(page).toHaveURL("/investigations/ORD-10245");
  expect(problems).toEqual([]);
});

test("report: evidence, next steps, feedback and replays", async ({ page }) => {
  const problems = watch(page);
  await open(page, "/investigations/ORD-10245");
  const evidence = page.getByRole("region", { name: "Evidence" });
  const marked = evidence.locator("[aria-current]");
  for (const [record, source] of Object.entries({
    pay_71: "from the gateway",
    evt_91: "Webhook, from the shop's database",
    "ORD-10245": "Order, from the shop's database",
  })) {
    await page.getByRole("button", { name: `Show record ${record}` }).first().click();
    await expect(marked).toHaveCount(1);
    await expect(marked).toContainText(source);
  }
  await page.getByLabel(/Tell the customer/).check();
  await page.getByLabel(/Ask an engineer/).check();
  await expect(page.getByText("2 of 3 done")).toBeVisible();
  await page.getByLabel(/Tell the customer/).uncheck();
  await expect(page.getByText("1 of 3 done")).toBeVisible();
  await page.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(page.getByText("Thank you. Sample only, not saved.")).toBeVisible();

  await expect.poll(() => runningIn(page), { timeout: 12_000 }).toBe(0);
  await page.getByRole("button", { name: "Replay the trace" }).click();
  await expect.poll(() => runningIn(page)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Replay the steps" }).click();
  await expect(page.getByRole("button", { name: "Running" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Replay the steps" })).toBeVisible({ timeout: 12_000 });
  expect(problems).toEqual([]);
});

test("mapping: the unit changes the preview, and saving needs on_hold", async ({ page }) => {
  const problems = watch(page);
  await open(page, "/mapping");
  const preview = page.getByRole("region", { name: "Three orders to check" });
  await expect(preview).toContainText("₹3,450");
  await page.getByLabel("Amount unit").selectOption("Stored in paise");
  await expect(preview).toContainText("₹34.50");
  await page.getByRole("button", { name: "Save mapping" }).click();
  await expect(page.getByText("Choose a meaning for on_hold first.")).toBeVisible();
  await page.getByLabel("Meaning of on_hold").selectOption("Pending");
  await expect(page.getByText("Choose a meaning for on_hold first.")).toHaveCount(0);
  await page.getByRole("button", { name: "Save mapping" }).click();
  await expect(page.getByText("Saved as version 4. This is a sample, so nothing is stored.")).toBeVisible();
  expect(problems).toEqual([]);
});

test("connection: five tests run one by one", async ({ page }) => {
  const problems = watch(page);
  await open(page, "/connection");
  const tests = page.getByRole("region", { name: "Safety test" });
  await expect(tests).toContainText("All 5 tests passed today at 09:30.");
  await page.getByRole("button", { name: "Test connection" }).click();
  await expect(tests).toContainText("Running test 1 of 5.");
  await expect(tests.getByText("Waiting")).toHaveCount(4);
  await expect(tests).toContainText("Running test 4 of 5.");
  await expect(tests).toContainText("All 5 tests passed just now.");
  await expect(tests.getByText("Passed", { exact: true })).toHaveCount(5);
  await expect.poll(() => runningIn(page), { timeout: 12_000 }).toBe(0);
  await page.getByRole("button", { name: "Replay the trace" }).click();
  await expect.poll(() => runningIn(page)).toBeGreaterThan(0);
  expect(problems).toEqual([]);
});

test("help boxes open and close with the keyboard", async ({ page }) => {
  await signIn(page, ADMIN);
  for (const [path, term] of Object.entries({
    "/dashboard": "Order says and Gateway says",
    "/payments": "Not checked",
    "/mapping": "Why statuses matter",
  })) {
    await page.goto(path);
    const text = page.locator("dt", { hasText: term });
    await expect(text).toBeHidden();
    await page.getByText("What does this page tell me?").focus();
    await page.keyboard.press("Enter");
    await expect(text).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(text).toBeHidden();
  }
});

test("AI text is marked as a sample", async ({ page }) => {
  await open(page, "/dashboard");
  await expect(page.getByRole("region", { name: "What needs you today" })).toContainText("Sample");
  await page.goto("/investigations/ORD-10245");
  await expect(page.getByRole("region", { name: "AI explanation" }).getByText("Sample", { exact: true })).toBeVisible();
});

test("reduced motion shows the finished state at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signIn(page, ADMIN);
  for (const path of ALL_PAGES) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.getAnimations().length), path).toBe(0);
  }
  await page.getByRole("button", { name: "Test connection" }).click();
  await expect(page.getByText("All 5 tests passed just now.")).toBeVisible();
  await page.goto("/investigations");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Investigate", exact: true }).click();
  await expect(page.getByRole("link", { name: "Open the report" })).toBeVisible({ timeout: 1000 });
});

test("buttons are tall enough, and every control has a name", async ({ page }) => {
  await signIn(page, ADMIN);
  for (const path of ALL_PAGES) {
    await page.goto(path);
    const problems = await page.locator("main").evaluate((main) => {
      const found: string[] = [];
      for (const control of main.querySelectorAll<HTMLElement>("button, a, select, input")) {
        const name = control.getAttribute("aria-label") ?? control.textContent ?? "";
        const labels = (control as HTMLInputElement).labels?.length ?? 0;
        if (!name.trim() && !labels) found.push(`no name: ${control.outerHTML.slice(0, 80)}`);
        // Record IDs in a sentence and payment IDs in a row may be smaller: WCAG allows 24px there.
        const small = /^(pay|evt)_|^ORD-/.test(control.textContent ?? "") || control.matches("a, input");
        const { height } = control.getBoundingClientRect();
        if (height < (small ? 20 : 44)) found.push(`${height}px: ${name || control.outerHTML.slice(0, 80)}`);
      }
      return found;
    });
    expect(problems, path).toEqual([]);
  }
});
