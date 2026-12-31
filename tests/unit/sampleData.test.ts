import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, test } from "node:test";
import {
  getConnection,
  getInvestigations,
  getMapping,
  getOverview,
  getPayments,
  getReport,
  getSteps,
} from "@/lib/server/sample-data";

const original = { ...process.env };
afterEach(() => {
  process.env = { ...original };
});

/** Adds up one number of every item in a list. */
const sum = <Item>(items: Item[], pick: (item: Item) => number) => items.reduce((total, item) => total + pick(item), 0);

test("production refuses sample data unless it is allowed with the exact text true", async () => {
  Object.assign(process.env, { NODE_ENV: "production" });
  for (const value of [undefined, "", "false", "TRUE", "1"]) {
    if (value === undefined) delete process.env.ALLOW_SAMPLE_DATA;
    else process.env.ALLOW_SAMPLE_DATA = value;
    const readers = [getOverview, getPayments, getInvestigations, getSteps, getMapping, getConnection];
    for (const read of [...readers, () => getReport("ORD-10245")]) {
      await assert.rejects(read, /CONFIG_SAMPLE_DATA_OFF/);
    }
  }
  process.env.ALLOW_SAMPLE_DATA = "true";
  assert.equal((await getPayments()).length, 12);
});

test("the totals add up", async () => {
  const { totals, flow, days, failureReasons, gateways, orderUpdates } = await getOverview();
  const week = totals.last7Days;
  assert.deepEqual([week.successful, week.failed, week.pending, week.attempts], [828, 116, 8, 952]);
  assert.equal(week.successful + week.failed + week.pending, week.attempts);
  assert.equal(flow.captured - flow.stopped, week.successful);
  assert.equal(flow.started - flow.captured, flow.notPaid);
  assert.equal(flow.notPaidFailed + flow.notPaidWaiting, flow.notPaid);
  assert.equal(sum(failureReasons, ({ count }) => count), week.failed);
  assert.equal(sum(orderUpdates, ({ count }) => count), flow.captured);
  for (const list of [days, gateways]) {
    assert.equal(sum<{ successful: number }>(list, ({ successful }) => successful), week.successful);
    assert.equal(sum<{ failed: number }>(list, ({ failed }) => failed), week.failed);
    assert.equal(sum<{ pending: number }>(list, ({ pending }) => pending), week.pending);
  }
});

test("only ORD-10245 has a report", async () => {
  assert.equal((await getReport("ORD-10245"))?.steps.length, 5);
  for (const id of ["ORD-10238", "", "__proto__"]) assert.equal(await getReport(id), null);
});

test("both admin pages check the role", () => {
  for (const page of ["mapping", "connection"]) {
    const code = readFileSync(`app/(private)/${page}/page.tsx`, "utf8");
    assert.match(code, /requireAdmin\(await requireSession\(\)\)/);
  }
});
