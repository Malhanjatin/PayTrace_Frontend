import type { Metadata } from "next";
import { Columns } from "@/components/Columns/Columns";
import { HelpBox } from "@/components/HelpBox/HelpBox";
import { NoData } from "@/components/NoData/NoData";
import { isSampleDataAllowed } from "@/config/env";
import { requireSession } from "@/features/auth/server/requireSession";
import { AiSummary } from "@/features/overview/components/AiSummary/AiSummary";
import { DayChart } from "@/features/overview/components/DayChart/DayChart";
import { FailureReasons } from "@/features/overview/components/FailureReasons/FailureReasons";
import { GatewayShares } from "@/features/overview/components/GatewayShares/GatewayShares";
import { OrderUpdates } from "@/features/overview/components/OrderUpdates/OrderUpdates";
import { OverviewBoard } from "@/features/overview/components/OverviewBoard/OverviewBoard";
import { ProblemOrders } from "@/features/overview/components/ProblemOrders/ProblemOrders";
import { getOverview } from "@/lib/server/sample-data";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Overview | PayTrace" };

/** The words on this page, explained in the help box. */
const HELP = [
  {
    term: "Order says and Gateway says",
    text: "The first is your shop's record. The second is what the payment company recorded. A problem is when they disagree.",
  },
  {
    term: "Webhook",
    text: 'A message the gateway sends to your shop, such as "payment received". If it fails, the order may stay pending.',
  },
  {
    term: "Failed payment",
    text: "The customer tried to pay and it did not work. This is different from an order that was paid but not updated.",
  },
];

/** The /dashboard page. */
export default async function DashboardPage() {
  const { companyName } = await requireSession();
  if (!isSampleDataAllowed()) return <NoData />;
  const { totals, flow, days, usualFailedRange, failureReasons, gateways, orderUpdates, problemOrders, aiSummary } =
    await getOverview();
  return (
    <>
      <OverviewBoard totals={totals} flow={flow} companyName={companyName}>
        <AiSummary items={aiSummary} />
      </OverviewBoard>
      <ProblemOrders orders={problemOrders} />
      <Columns split="wide-first">
        <DayChart days={days} usual={usualFailedRange} />
        <FailureReasons reasons={failureReasons} />
      </Columns>
      <Columns split="equal">
        <GatewayShares gateways={gateways} />
        <OrderUpdates updates={orderUpdates} captured={flow.captured} />
      </Columns>
      <HelpBox items={HELP} />
    </>
  );
}
