import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { DataTable } from "@/components/DataTable/DataTable";
import { StatusChip, toneOf } from "@/components/StatusChip/StatusChip";
import { TextLink } from "@/components/TextLink/TextLink";
import type { Investigation } from "@/lib/server/sample-data";

type PastInvestigationsProps = { investigations: Investigation[]; companyName: string };

/** Investigations that ran before. Only the sample order has a report to open. */
export function PastInvestigations({ investigations, companyName }: PastInvestigationsProps) {
  return (
    <Card variant="compact" stack aria-labelledby="past-heading">
      <CardHeading id="past-heading" title="Past investigations">
        Everyone at {companyName} can see these.
      </CardHeading>
      <DataTable
        label="Past investigations"
        size="large"
        columns={[
          { label: "Order", width: "15%" },
          { label: "Result", width: "39%" },
          { label: "Status", width: "16%" },
          { label: "Started by", width: "12%" },
          { label: "Time", width: "8%" },
          { label: "Report", width: "10%", hideLabel: true },
        ]}
        rows={investigations.map(({ order, result, status, startedBy, time, hasReport }) => ({
          key: order,
          cells: [
            order,
            result,
            <StatusChip key="status" tone={toneOf(status)}>
              {status}
            </StatusChip>,
            startedBy,
            time,
            hasReport && (
              <TextLink key="link" href={`/investigations/${order}`}>
                Open report
              </TextLink>
            ),
          ],
        }))}
      />
    </Card>
  );
}
