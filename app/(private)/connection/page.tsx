import type { Metadata } from "next";
import { Card } from "@/components/Card/Card";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireAdmin, requireSession } from "@/features/auth/server/requireSession";

/** Text for the browser tab. It checks the role too, or a member would see the name of the page there. */
export async function generateMetadata(): Promise<Metadata> {
  requireAdmin(await requireSession());
  return { title: "Connection | PayTrace" };
}

/** The /connection page. Admins only: members get "Page not found". */
export default async function ConnectionPage() {
  const { companyName } = requireAdmin(await requireSession());
  if (!isSampleDataAllowed()) return <NoData />;
  return (
    <>
      <PageTitle title="Connected, and" accent="read-only.">
        <p>PayTrace can read {companyName}&apos;s payment tables. It cannot change them.</p>
      </PageTitle>
      <Card variant="compact">The connection content comes in part 5.</Card>
    </>
  );
}
