import "server-only";
import { isSampleDataAllowed } from "@/config/env";
import { AppError } from "@/lib/AppError";
import data from "./data.json";

/**
 * Made-up data for the dashboard. Pages read it only through these functions, so
 * each one can later ask FastAPI instead without a change to the pages.
 *
 * They are async for the same reason. Call requireSession before any of them.
 */

/**
 * Returns the sample data, and refuses in production unless it was allowed.
 * Pages check this first and show a notice. This is the second lock.
 */
function readData() {
  if (!isSampleDataAllowed()) {
    throw new AppError("CONFIG_SAMPLE_DATA_OFF", "Sample data is not allowed in production.");
  }
  return data;
}

/** Totals, daily counts, reasons, orders with a problem and the AI summary, for the overview. */
export async function getOverview() {
  const { totals, flow, days, failureReasons, gateways, orderUpdates, problemOrders, aiSummary, usualFailedRange } =
    readData();
  return { totals, flow, days, failureReasons, gateways, orderUpdates, problemOrders, aiSummary, usualFailedRange };
}

/** Today's payments, newest first. */
export async function getPayments() {
  return readData().payments;
}

/** Past investigations, newest first. */
export async function getInvestigations() {
  return readData().investigations;
}

/** The five steps of every investigation, with what they found for ORD-10245. */
export async function getSteps() {
  return readData().steps;
}

/** The report about one order, or null if there is none. Only ORD-10245 has one. */
export async function getReport(id: string) {
  const { investigations, steps, report } = readData();
  const investigation = investigations.find(({ order, hasReport }) => order === id && hasReport);
  return investigation ? { ...investigation, ...report, steps } : null;
}

/** The lists of tables, columns and status values to match, and the orders to check them with. */
export async function getMapping() {
  return readData().mapping;
}

/** Where PayTrace reads from, the safety tests, and the people with an account. */
export async function getConnection() {
  return readData().connection;
}

/* Types for the components that show the data. Import them with "import type". */
export type Overview = Awaited<ReturnType<typeof getOverview>>;
export type Payment = Awaited<ReturnType<typeof getPayments>>[number];
export type Investigation = Awaited<ReturnType<typeof getInvestigations>>[number];
export type Step = Awaited<ReturnType<typeof getSteps>>[number];
export type Report = NonNullable<Awaited<ReturnType<typeof getReport>>>;
export type Mapping = Awaited<ReturnType<typeof getMapping>>;
export type Connection = Awaited<ReturnType<typeof getConnection>>;
