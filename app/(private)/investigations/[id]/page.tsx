import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Columns } from "@/components/Columns/Columns";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { StatCards } from "@/components/StatCards/StatCards";
import { TextLink } from "@/components/TextLink/TextLink";
import { TraceCard } from "@/components/TraceCard/TraceCard";
import { isSampleDataAllowed } from "@/config/env";
import { requireSession } from "@/features/auth/server/requireSession";
import { AiLimits } from "@/features/investigations/components/AiLimits/AiLimits";
import { Explanation } from "@/features/investigations/components/Explanation/Explanation";
import { NextSteps } from "@/features/investigations/components/NextSteps/NextSteps";
import { PaymentEvents } from "@/features/investigations/components/PaymentEvents/PaymentEvents";
import { ReportSteps } from "@/features/investigations/components/ReportSteps/ReportSteps";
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
      <PageTitle
        title={`${report.order} was paid, but`}
        accent="never updated."
        actions={<TextLink href="/investigations">Back to investigations</TextLink>}
      >
        <p>
          ₹2,000 through Gateway A. Started by {report.startedBy} at {report.time}.
        </p>
      </PageTitle>
      <StatCards label="What each record says" items={report.records} />
      <TraceCard id="trace-heading" title="Where the payment stopped" note="It took 40 seconds from start to failure.">
        <PaymentEvents events={report.events} />
      </TraceCard>
      <Explanation
        explanation={report.explanation}
        evidence={report.evidence}
        evidenceNote={report.evidenceNote}
        time={report.time}
      />
      <Columns split="equal">
        <NextSteps steps={report.nextSteps} />
        <AiLimits limits={report.aiLimits} />
      </Columns>
      <ReportSteps steps={report.steps} />
    </>
  );
}
