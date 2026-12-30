import assert from "node:assert/strict";
import { test } from "node:test";
import { isSameOrigin } from "@/lib/isSameOrigin";

/** Asks isSameOrigin about a POST to paytrace.example with this Origin. */
function check(origin?: string): boolean {
  const headers = new Headers({ host: "paytrace.example" });
  if (origin !== undefined) headers.set("origin", origin);
  return isSameOrigin({ headers } as Request);
}

test("accepts our own site", () => {
  assert.equal(check("https://paytrace.example"), true);
});

for (const origin of [
  undefined,
  "",
  "null",
  "https://evil.example",
  "https://paytrace.example.evil.example",
  "https://evil-paytrace.example",
  "https://paytrace.example:8443",
  "https://paytrace.example@evil.example",
]) {
  test(`refuses Origin ${origin ?? "missing"}`, () => assert.equal(check(origin), false));
}
