import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

/** Open to everyone. Ask the project owner before adding a file here. */
const PUBLIC = ["app/page.tsx", "app/login/page.tsx", "app/api/login/route.ts", "app/api/logout/route.ts"];

const files = readdirSync("app", { recursive: true, encoding: "utf8" })
  .map((name) => `app/${name.replaceAll("\\", "/")}`)
  .filter((name) => /\/(page|route)\.tsx?$/.test(name));

/** Reads a file without its comments, so a comment cannot pass for a real check. */
function readCode(file: string): string {
  return readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
}

test("finds the pages and route handlers", () => {
  assert.ok(files.includes("app/(private)/dashboard/page.tsx"));
  assert.ok(files.includes("app/api/login/route.ts"));
});

for (const file of files) {
  const code = readCode(file);

  if (!PUBLIC.includes(file)) {
    test(`${file} checks the session`, () => assert.match(code, /await requireSession\(\)/));
  }

  if (/export (?:async function|const) (?:POST|PUT|PATCH|DELETE)\b/.test(code)) {
    test(`${file} checks the Origin`, () => assert.match(code, /if \(!isSameOrigin\(request\)\)/));
  }
}
