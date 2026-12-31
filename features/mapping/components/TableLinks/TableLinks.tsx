import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { DataTable } from "@/components/DataTable/DataTable";
import { Diagram, DiagramBox } from "@/components/Diagram/Diagram";
import { Trace } from "@/components/TracePath/Trace";
import { TracePath } from "@/components/TracePath/TracePath";
import type { Mapping } from "@/lib/server/sample-data";

const LINES = [
  { d: "M112 150V122H340V76", delay: 0 },
  { d: "M407 150V76", delay: 0.5 },
  { d: "M305 43H215", delay: 1.1 },
];

/** Step 3 of the mapping: how the tables of the shop connect, as a picture and as a table. */
export function TableLinks({ links }: Pick<Mapping, "links">) {
  return (
    <Card variant="compact" stack aria-labelledby="links-heading">
      <CardHeading id="links-heading" title="3. Check how tables connect">
        PayTrace follows these links to find everything about one order.
      </CardHeading>
      <Trace>
        <Diagram
          size="medium"
          width={520}
          height={226}
          label="Webhooks and transactions connect to payments, and payments connect to orders."
        >
          {LINES.map(({ d, delay }) => (
            <TracePath
              key={d}
              d={d}
              tone="accent"
              delay={delay}
              dots={[{ tone: "failed", delay: delay + 0.3, time: 1.3 }]}
            />
          ))}
          <DiagramBox main x={10} y={10} width={205} height={66} title="customer_orders" note="Orders" />
          <DiagramBox x={305} y={10} width={205} height={66} title="payment_logs" note="Payments" />
          <DiagramBox x={10} y={150} width={205} height={66} title="gateway_callbacks" note="Webhooks" />
          <DiagramBox x={305} y={150} width={205} height={66} title="payment_transactions" note="Payment steps" />
        </Diagram>
      </Trace>
      <DataTable
        label="Links between tables"
        size="fluid"
        columns={[
          { label: "This table", width: "50%" },
          { label: "Connects to", width: "50%" },
        ]}
        rows={links.map(({ from, to }) => ({ key: from, cells: [from, to] }))}
      />
    </Card>
  );
}
