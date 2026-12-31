import type { Metadata } from "next";
import { Card } from "@/components/Card/Card";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireSession } from "@/features/auth/server/requireSession";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Payments | PayTrace" };

/** The /payments page. */
export default async function PaymentsPage() {
  const { companyName } = await requireSession();
  if (!isSampleDataAllowed()) return <NoData />;
  return (
    <>
      <PageTitle title="Every payment," accent="explained.">
        <p>Today at {companyName}. Choose a payment to see what it means.</p>
      </PageTitle>
      <Card variant="compact">The payments content comes in part 3.</Card>
    </>
  );
}
