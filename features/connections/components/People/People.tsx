import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import { DataTable } from "@/components/DataTable/DataTable";
import type { Connection } from "@/lib/server/sample-data";

/** The people of the company with an account, and what each may do. */
export function People({ people, companyName }: Pick<Connection, "people"> & { companyName: string }) {
  return (
    <Card variant="compact" stack aria-labelledby="people-heading">
      <CardHeading id="people-heading" title={`People at ${companyName}`}>
        The PayTrace operator adds accounts in version 1.
      </CardHeading>
      <DataTable
        label="People with an account"
        size="large"
        columns={[
          { label: "Name", width: "18%" },
          { label: "Email", width: "30%" },
          { label: "Role", width: "14%" },
          { label: "Can do", width: "38%" },
        ]}
        rows={people.map(({ name, email, role, canDo }) => ({ key: email, cells: [name, email, role, canDo] }))}
      />
    </Card>
  );
}
