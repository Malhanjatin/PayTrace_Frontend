import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { DataTable } from "@/components/DataTable/DataTable";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { TextLink } from "@/components/TextLink/TextLink";
import type { Overview } from "@/lib/server/sample-data";
import styles from "./ProblemOrders.module.css";

/** The order that has a report. */
const REPORTED_ORDER = "ORD-10245";

/** The orders where the shop and the gateway disagree. */
export function ProblemOrders({ orders }: { orders: Overview["problemOrders"] }) {
  return (
    <Card variant="compact" stack aria-labelledby="orders-heading">
      <CardHeading id="orders-heading" title="Orders that need attention">
        {orders.length} found in the last 24 hours. Orange means the customer has paid and is waiting.
      </CardHeading>
      <DataTable
        label="Orders that need attention"
        size="large"
        columns={[
          { label: "Order", width: "12%" },
          { label: "Amount", width: "10%", align: "right" },
          { label: "What we found", width: "34%" },
          { label: "Order says", width: "13%" },
          { label: "Gateway says", width: "14%" },
          { label: "Placed", width: "7%" },
          { label: "Next step", width: "10%", hideLabel: true },
        ]}
        rows={orders.map((order) => ({
          key: order.order,
          cells: [
            order.order,
            order.amount,
            <span key="finding" className={order.customerWaiting ? styles.waiting : styles.finding}>
              {order.finding}
            </span>,
            <StatusChip key="status" tone={order.customerWaiting ? "failed" : "waiting"}>
              {order.orderSays}
            </StatusChip>,
            order.gatewaySays,
            order.placed,
            order.order === REPORTED_ORDER ? (
              <TextLink key="link" href={`/investigations/${REPORTED_ORDER}`}>
                Open report
              </TextLink>
            ) : (
              <TextLink key="link" href="/investigations">
                Investigate
              </TextLink>
            ),
          ],
        }))}
      />
    </Card>
  );
}
