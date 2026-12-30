import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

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

  const serverOnly = ["API_URL", "MOCK_AUTH", "paytrace_session", "access_token", "/api/v1/", "@paytrace.test"];
  for (const text of [...serverOnly, ...readLocalValues()]) expect(code.includes(text)).toBe(false);
  expect(code).not.toMatch(/PRIVATE KEY-----|\b(?:sk|rk|rzp)_(?:live|test)_\w{8}|\bAKIA[0-9A-Z]{16}|\beyJ[\w-]{10,}\.eyJ/);
});

test("there are no public source maps", () => {
  expect(files.filter((name) => name.endsWith(".map"))).toEqual([]);
});

test("the server stops when MOCK_AUTH is on in production", async () => {
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3198"], {
    env: { ...process.env, MOCK_AUTH: "true", NODE_ENV: "production" },
  });
  let log = "";
  server.stdout.on("data", (text) => (log += text));
  server.stderr.on("data", (text) => (log += text));
  const timer = setTimeout(() => server.kill(), 15_000);
  const [exitCode] = await once(server, "exit");
  clearTimeout(timer);

  expect(exitCode).toBe(1);
  expect(log).toContain("CONFIG_MOCK_IN_PRODUCTION");
  await expect(fetch("http://localhost:3198/login")).rejects.toThrow();
});
