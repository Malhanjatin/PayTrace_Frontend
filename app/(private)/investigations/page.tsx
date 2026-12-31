import type { Metadata } from "next";
import { Card } from "@/components/Card/Card";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireSession } from "@/features/auth/server/requireSession";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Investigations | PayTrace" };

/** The /investigations page. */
export default async function InvestigationsPage() {
  await requireSession();
  if (!isSampleDataAllowed()) return <NoData />;
  return (
    <>
      <PageTitle title="Ask about one order," accent="get the full story.">
        <p>Enter an order number, then watch each step as it happens.</p>
      </PageTitle>
      <Card variant="compact">The investigations content comes in part 4.</Card>
    </>
  );
}
