import { expect, type Locator, type Page } from "@playwright/test";

/** The password of every made-up account in mockFastApi.cjs. */
export const PASSWORD = "made up password";

/**
 * Waits until React controls an element. The server sends finished HTML, so a
 * button is visible before it works. On a slow computer a test can be faster.
 */
async function waitForReact(element: Locator) {
  await expect
    .poll(() => element.evaluate((node) => Object.keys(node).some((key) => key.startsWith("__reactProps"))))
    .toBe(true);
}

/**
 * Makes waitForSessionGuard work on every page opened after this call. It notes
 * when SessionGuard opens its channel, which is when it starts to listen.
 */
export async function watchSessionGuard(page: Page) {
  await page.addInitScript(() => {
    const Original = window.BroadcastChannel;
    window.BroadcastChannel = class extends Original {
      constructor(name: string) {
        super(name);
        Object.assign(window, { guardIsListening: true });
      }
    };
  });
}

/** Waits until SessionGuard listens on the current page. */
export async function waitForSessionGuard(page: Page) {
  await page.waitForFunction(() => "guardIsListening" in window);
}

/** Signs in through the real form and waits for the dashboard. */
export async function signIn(page: Page, email: string, path = "/login") {
  await page.goto(path);
  const button = page.getByRole("button", { name: "Sign in" });
  await waitForReact(button);
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await button.click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

/** Clicks "Sign out" as soon as the button works. */
export async function clickSignOut(page: Page) {
  const button = page.getByRole("button", { name: "Sign out" });
  await waitForReact(button);
  await button.click();
}

/** Signs out with the button and waits for the login page. */
export async function signOut(page: Page) {
  await clickSignOut(page);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
}
