import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/Card/Card";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireSession } from "@/features/auth/server/requireSession";
import { getReport } from "@/lib/server/sample-data";

/** Text for the browser tab. It does not repeat the address, which can be any text. */
export const metadata: Metadata = { title: "Report | PayTrace" };

/** The /investigations/<order number> page: the report about one order. */
export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  if (!isSampleDataAllowed()) return <NoData />;
  const report = await getReport((await params).id);
  if (!report) notFound();
  return (
    <>
      <PageTitle title={`${report.order} was paid, but`} accent="never updated.">
        <p>
          ₹2,000 through Gateway A. Started by {report.startedBy} at {report.time}.
        </p>
      </PageTitle>
      <Card variant="compact">The report content comes in part 4.</Card>
    </>
  );
}
