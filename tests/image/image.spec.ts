import { spawnSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { TEST_PROXY_SECRET } from "../support/proxySecret";

const IMAGE = "paytrace-frontend";

/** Runs docker and returns its exit code and everything it printed. */
function docker(...args: string[]) {
  const { status, stdout, stderr } = spawnSync("docker", args, { encoding: "utf8", timeout: 25_000 });
  return { status, output: `${stdout}${stderr}` };
}

/** Runs one shell command in a new container and returns what it printed. */
function runInImage(command: string): string {
  return docker("run", "--rm", "--entrypoint", "sh", IMAGE, "-c", command).output.trim();
}

test("the server does not run as root and cannot change its own code", () => {
  expect(runInImage("id -un")).toBe("node");
  expect(runInImage("touch /app/server.js /app/.next/x 2>/dev/null || echo refused")).toBe("refused");
});

test("the image has no settings, source code, source maps or package manager", () => {
  expect(runInImage("ls /app/server.js")).toBe("/app/server.js");
  const unwanted = "-name '.env*' -o -name '.git' -o -name 'tests' -o -path '/app/features' -o -path '/app/.next/static/*.map'";
  expect(runInImage(`find /app -path /app/node_modules -prune -o \\( ${unwanted} \\) -print`)).toBe("");
  expect(runInImage("command -v npm npx yarn corepack || echo none")).toBe("none");
});

test("the image has no secret in its settings or build steps", () => {
  const details = docker("inspect", IMAGE).output + docker("history", "--no-trunc", IMAGE).output;
  // Proves that the details were really read.
  expect(details).toContain("server.js");
  expect(details).not.toMatch(/API_URL|MOCK_AUTH|FRONTEND_PROXY_SECRET|PASSWORD|TOKEN/);
});

const UNSAFE_SETTINGS = [
  { code: "CONFIG_PROXY_SECRET_MISSING", settings: [] },
  { code: "CONFIG_MOCK_IN_PRODUCTION", settings: ["MOCK_AUTH=true", `FRONTEND_PROXY_SECRET=${TEST_PROXY_SECRET}`] },
];

for (const { code, settings } of UNSAFE_SETTINGS) {
  test(`the container does not start with ${code}`, () => {
    const { status, output } = docker("run", "--rm", ...settings.flatMap((value) => ["-e", value]), IMAGE);
    expect(status).toBe(1);
    expect(output).toContain(code);
    expect(output).not.toContain(TEST_PROXY_SECRET);
  });
}
