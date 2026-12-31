import { once } from "node:events";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { TEST_PROXY_SECRET } from "../support/proxySecret";
import { startApp } from "../support/startApp";

/** Everything in .next/static can be downloaded by anyone. */
const STATIC = ".next/static";
const files = readdirSync(STATIC, { recursive: true, encoding: "utf8" });

/** Values from this computer's own settings, which must never be in browser code. */
function readLocalValues(): string[] {
  if (!existsSync(".env.local")) return [];
  return readFileSync(".env.local", "utf8")
    .split("\n")
    .map((line) => line.match(/^\w+=(.{8,})$/)?.[1]?.trim() ?? "")
    .filter(Boolean);
}

test("browser files contain no secrets or server code", () => {
  const code = files
    .filter((name) => /\.(js|css|json|html|txt)$/.test(name))
    .map((name) => readFileSync(`${STATIC}/${name}`, "utf8"))
    .join("\n");
  // Proves that our own code was really read.
  expect(code).toContain("Email or password is incorrect.");

  const serverOnly = [
    "API_URL",
    "MOCK_AUTH",
    "FRONTEND_PROXY_SECRET",
    "X-PayTrace-",
    "paytrace_session",
    "access_token",
    "/api/v1/",
    "@paytrace.test",
  ];
  for (const text of [...serverOnly, ...readLocalValues()]) expect(code.includes(text)).toBe(false);
  expect(code).not.toMatch(/PRIVATE KEY-----|\b(?:sk|rk|rzp)_(?:live|test)_\w{8}|\bAKIA[0-9A-Z]{16}|\beyJ[\w-]{10,}\.eyJ/);
});

test("there are no public source maps", () => {
  expect(files.filter((name) => name.endsWith(".map"))).toEqual([]);
});

const UNSAFE_SETTINGS = [
  { code: "CONFIG_MOCK_IN_PRODUCTION", MOCK_AUTH: "true", FRONTEND_PROXY_SECRET: TEST_PROXY_SECRET },
  { code: "CONFIG_PROXY_SECRET_MISSING", MOCK_AUTH: "false", FRONTEND_PROXY_SECRET: "" },
  { code: "CONFIG_PROXY_SECRET_INVALID", MOCK_AUTH: "false", FRONTEND_PROXY_SECRET: "too-short" }, // secret-scan: allow
];

for (const { code, ...settings } of UNSAFE_SETTINGS) {
  test(`production does not start with ${code}`, async () => {
    const { server, readLog } = startApp(3198, settings);
    const timer = setTimeout(() => server.kill(), 15_000);
    const [exitCode] = await once(server, "exit");
    clearTimeout(timer);

    expect(exitCode).toBe(1);
    expect(readLog()).toContain(code);
    expect(readLog()).not.toContain("too-short");
    await expect(fetch("http://localhost:3198/login")).rejects.toThrow();
  });
}
