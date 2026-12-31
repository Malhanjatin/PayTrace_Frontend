import type { Metadata } from "next";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireSession } from "@/features/auth/server/requireSession";
import { InvestigationForm } from "@/features/investigations/components/InvestigationForm/InvestigationForm";
import { PastInvestigations } from "@/features/investigations/components/PastInvestigations/PastInvestigations";
import { getInvestigations, getSteps } from "@/lib/server/sample-data";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Investigations | PayTrace" };

/** The /investigations page. */
export default async function InvestigationsPage() {
  const { companyName } = await requireSession();
  if (!isSampleDataAllowed()) return <NoData />;
  const [steps, investigations] = await Promise.all([getSteps(), getInvestigations()]);
  return (
    <>
      <PageTitle title="Ask about one order," accent="get the full story.">
        <p>Enter an order number, then watch each step as it happens.</p>
      </PageTitle>
      <InvestigationForm steps={steps} />
      <PastInvestigations investigations={investigations} companyName={companyName} />
    </>
  );
}
