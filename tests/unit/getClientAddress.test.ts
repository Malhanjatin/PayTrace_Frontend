import assert from "node:assert/strict";
import { test } from "node:test";
import { getClientAddress } from "@/features/auth/server/getClientAddress";

const CASES: [string | undefined, string | null][] = [
  ["1.2.3.4, 203.0.113.5", "203.0.113.5"],
  ["203.0.113.5", "203.0.113.5"],
  ["1.2.3.4,2001:db8::1", "2001:db8::1"],
  ["203.0.113.5, not-an-address", null],
  ["203.0.113.5,", null],
  ["203.0.113.5:4711", null],
  ["999.1.1.1", null],
  ["", null],
  [undefined, null],
];

for (const [header, expected] of CASES) {
  test(`X-Forwarded-For ${JSON.stringify(header)} gives ${expected}`, () => {
    const headers = new Headers(header === undefined ? {} : { "X-Forwarded-For": header });
    assert.equal(getClientAddress(headers), expected);
  });
}
