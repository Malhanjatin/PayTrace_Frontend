import { expect, test, type Page } from "@playwright/test";
import { signIn } from "./helpers";

const LINKS = {
  Problem: "The money moved. The order didn't.",
  Product: "One order number. The full story.",
  "How it works": "From order number to answer",
  About: "Why we are building PayTrace",
  Help: "Common questions",
  Contact: "Talk to us",
};

/** Checks that a section heading is on screen and not under the header, once scrolling has stopped. */
async function expectClearOfHeader(page: Page, heading: string) {
  const title = page.getByRole("heading", { name: heading, level: 2 });
  await expect(title).toBeInViewport({ ratio: 1 });
  await expect
    .poll(async () => {
      const header = await page.locator("header").boundingBox();
      const box = await title.boundingBox();
      return box!.y - (header!.y + header!.height);
    })
    .toBeGreaterThan(0);
}

test.describe("with reduced motion", () => {
  // Jumps instead of gliding, so the checks do not race with the scrolling.
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("each menu link shows its section below the header", async ({ page }) => {
    await page.goto("/login");
    const menu = page.getByRole("navigation", { name: "Main" });
    await expect(menu.getByRole("link")).toHaveText(Object.keys(LINKS));
    for (const [label, heading] of Object.entries(LINKS)) {
      await menu.getByRole("link", { name: label }).click();
      await expectClearOfHeader(page, heading);
    }
  });

  test("the links work with the keyboard", async ({ page }) => {
    await page.goto("/login");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "PayTrace" }).first()).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Problem" }).first()).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expectClearOfHeader(page, LINKS.Product);
  });

  test("the header turns solid and offers Sign in after the form is gone", async ({ page }) => {
    await page.goto("/login");
    const link = page.locator("header").getByRole("link", { name: "Sign in" });
    await expect(page.getByLabel("Work email")).toBeInViewport();
    await expect(link).toHaveCount(0);

    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Help" }).click();
    await expect(link).toBeVisible();
    const bar = page.locator("header").locator("xpath=../..");
    await expect(bar).toHaveCSS("background-color", "rgb(12, 12, 14)");

    await link.click();
    await expect(page.getByLabel("Work email")).toBeInViewport({ ratio: 1 });
    await expect(link).toHaveCount(0);
  });

  test("nothing glides", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  });
});

test("the address and the marked link follow the scrolling", async ({ page }) => {
  await page.goto("/login");
  const current = page.getByRole("navigation", { name: "Main" }).locator("[aria-current]");
  await expect(current).toHaveCount(0);
  for (const [id, label] of [["problem", "Problem"], ["how-it-works", "How it works"], ["help", "Help"]]) {
    await page.evaluate((name) => document.getElementById(name!)!.scrollIntoView(), id);
    await expect(page).toHaveURL(`/${id}`);
    await expect(current).toHaveText([label!]);
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page).toHaveURL("/contact");
  await expect(current).toHaveText(["Contact"]);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page).toHaveURL("/login");
  await expect(current).toHaveCount(0);
});

test("each menu link stays in the address, also in a tall window", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1500 });
  await page.goto("/login");
  const menu = page.getByRole("navigation", { name: "Main" });
  for (const label of Object.keys(LINKS)) {
    await menu.getByRole("link", { name: label }).click();
    // Longer than the glide and the wait after it.
    await page.waitForTimeout(1500);
    await expect(page).toHaveURL(`/${label.toLowerCase().replaceAll(" ", "-")}`);
    await expect(menu.locator("[aria-current]")).toHaveText([label]);
  }
});

test("an address with a section opens there", async ({ page }) => {
  await page.goto("/about");
  await expectClearOfHeader(page, LINKS.About);
  await page.waitForTimeout(500);
  await expect(page).toHaveURL("/about");
});

test("a section link adds one step to the history and keeps the page loaded", async ({ page }) => {
  await page.goto("/login");
  await page.evaluate(() => (document.body.dataset.old = "yes"));
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Help" }).click();
  await expect(page).toHaveURL("/help");
  await expectClearOfHeader(page, LINKS.Help);
  // Tab continues inside the section.
  await page.keyboard.press("Tab");
  await expect(page.locator("summary").first()).toBeFocused();

  await page.goBack();
  await expect(page).toHaveURL("/login");
  await expect(page.getByLabel("Work email")).toBeInViewport();
  await page.goForward();
  await expect(page).toHaveURL("/help");
  await expectClearOfHeader(page, LINKS.Help);
  await expect(page.locator("body[data-old]")).toHaveCount(1);
});

test("Back and Forward work while the page still glides", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Help" }).click();
  // Half-way: the glide goes on for much longer than this.
  await page.waitForFunction(() => window.scrollY > 800);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page).toHaveURL("/login");
  await page.goForward();
  await expectClearOfHeader(page, LINKS.Help);
  await page.waitForTimeout(500);
  await expect(page).toHaveURL("/help");
});

test("a reload stays at the section, and unknown addresses are not found", async ({ page, request }) => {
  await page.goto("/how-it-works");
  await expect(page).toHaveURL("/how-it-works");
  await page.reload();
  await expect(page).toHaveURL("/how-it-works");
  await expectClearOfHeader(page, LINKS["How it works"]);
  for (const path of ["/nowhere", "/about/more", "/%2F%2Fevil.test", "/constructor"]) {
    expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(404);
  }
});

test("the logo loads the page again from the top", async ({ page }) => {
  await page.goto("/help");
  await expectClearOfHeader(page, LINKS.Help);
  for (const place of ["header", "footer"]) {
    await page.evaluate(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
      document.body.dataset.old = "yes";
    });
    await page.locator(place).getByRole("link", { name: "PayTrace" }).click();
    await expect(page.locator("body[data-old]")).toHaveCount(0);
    await expect(page).toHaveURL("/login");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
});

test("the scroll line draws itself down to the end of the page", async ({ page }) => {
  await page.goto("/login");
  /** How far the line beside each section is drawn, from 0 to 1. Waits until a scroll or new size is drawn. */
  const drawn = () =>
    page.evaluate(async () => {
      for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
      return [...document.querySelectorAll("main section > [aria-hidden]")].map((line) => {
        const [animation] = line.getAnimations({ subtree: true });
        return animation?.effect?.getComputedTiming().progress ?? null;
      });
    });
  await expect.poll(drawn).toEqual([0, 0, 0, 0, 0, 0]);
  for (const height of [700, 900, 1400, 1800]) {
    await page.setViewportSize({ width: 1280, height });
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect.poll(drawn).toEqual([1, 1, 1, 1, 1, 1]);
  }
});

test("the page glides to a section by default", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
  await page.getByRole("link", { name: "Contact" }).first().click();
  await expect(page.getByRole("heading", { name: "Talk to us" })).toBeInViewport({ ratio: 1 });
});

test("the menu on a phone opens, closes and leads to a section", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/login");
  const menu = page.getByRole("navigation", { name: "Menu" });
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();

  // Clicks again if React was not ready for the first one.
  await expect(async () => {
    await menu.getByRole("button", { name: "Open menu" }).click({ timeout: 1000 });
    await expect(menu.getByRole("link", { name: "Help" })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(menu.getByRole("link")).toHaveText([...Object.keys(LINKS), "Sign in"]);
  await page.keyboard.press("Escape");
  await expect(menu.getByRole("link", { name: "Help" })).toBeHidden();
  await expect(menu.getByRole("button", { name: "Open menu" })).toBeFocused();

  await page.keyboard.press("Enter");
  await menu.getByRole("link", { name: "Help" }).click();
  await expect(menu.getByRole("link", { name: "Help" })).toBeHidden();
  await expectClearOfHeader(page, LINKS.Help);
});

test("each help question opens its answer, also with the keyboard", async ({ page }) => {
  await page.goto("/help");
  const answers = {
    "Who can use PayTrace?": "Shoppers do not sign in.",
    "I paid for an order. Can you help me?": "Please contact the shop you bought from.",
    "How do I get an account?": "Ask your company's PayTrace administrator.",
    "I forgot my password.": "Ask your administrator to help you get back in.",
    "Can PayTrace change our database?": "No. It uses an account that can only read.",
    "What if something is missing?": "The report says what is missing instead of guessing.",
  };
  await expect(page.locator("details")).toHaveCount(Object.keys(answers).length);
  for (const [question, answer] of Object.entries(answers)) {
    await expect(page.getByText(answer)).toBeHidden();
    await page.getByText(question, { exact: true }).click();
    await expect(page.getByText(answer)).toBeVisible();
  }
  const first = page.locator("summary").first();
  await first.press("Enter");
  await expect(page.getByText("Shoppers do not sign in.")).toBeHidden();
});

test("signing in works after coming back from a section", async ({ page }) => {
  await signIn(page, "ana@shop-a.test", "/contact");
  await expect(page.getByText("Signed in to Shop A")).toBeVisible();
});

for (const width of [320, 360, 768, 1280, 1440]) {
  test(`nothing scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/login");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    // Wider than 320px the header has its button now, which makes it widest.
    if (width > 320) {
      await expect(page.locator("header").getByRole("link", { name: "Sign in" }).first()).toBeVisible();
    }
    // Elements that stick out, even where the browser would hide them.
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll("header *, main *, footer *")]
        .filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
        .map((element) => element.outerHTML.slice(0, 80)),
    );
    expect(wide).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("the page has one h1, unique ids, a title, a description and safe links", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page).toHaveTitle("PayTrace | Find out why a paid order is stuck");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /follows each payment/);
  await expect(page.getByRole("link", { name: "Email us" })).toHaveAttribute("href", /^mailto:\S+@\S+$/);

  const { repeated, links } = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
    return {
      repeated: ids.filter((id, index) => ids.indexOf(id) !== index),
      links: [...document.querySelectorAll("a")].map((link) => link.getAttribute("href") ?? ""),
    };
  });
  expect(repeated).toEqual([]);
  for (const link of links) {
    expect(link).toMatch(/^(#sign-in$|mailto:|\/(login|problem|product|how-it-works|about|help|contact)$)/);
    if (link.startsWith("#")) await expect(page.locator(link)).toHaveCount(1);
  }
});
