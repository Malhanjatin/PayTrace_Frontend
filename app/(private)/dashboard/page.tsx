import type { Metadata } from "next";
import { Card } from "@/components/Card/Card";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireSession } from "@/features/auth/server/requireSession";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Overview | PayTrace" };

/** The /dashboard page. */
export default async function DashboardPage() {
  const { companyName } = await requireSession();
  if (!isSampleDataAllowed()) return <NoData />;
  return (
    <>
      <PageTitle title="3 payments arrived." accent="3 orders never moved.">
        <p>{companyName}. Last checked at 10:20, 2 minutes ago.</p>
      </PageTitle>
      <Card variant="compact">The overview content comes in part 2.</Card>
    </>
  );
}
