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

/** Totals, daily counts, reasons and orders with a problem, for the overview. */
export async function getOverview() {
  const { totals, flow, days, usualFailedRange, failureReasons, gateways, orderUpdates, problemOrders } = readData();
  return { totals, flow, days, usualFailedRange, failureReasons, gateways, orderUpdates, problemOrders };
}

/** Today's payments, newest first. */
export async function getPayments() {
  return readData().payments;
}

/** Past investigations, newest first. */
export async function getInvestigations() {
  return readData().investigations;
}

/** The report about one order, or null if there is none. Only ORD-10245 has one. */
export async function getReport(id: string) {
  const { investigations, steps } = readData();
  const investigation = investigations.find(({ order, hasReport }) => order === id && hasReport);
  return investigation ? { ...investigation, steps } : null;
}
