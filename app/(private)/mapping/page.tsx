import type { Metadata } from "next";
import { Card } from "@/components/Card/Card";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireAdmin, requireSession } from "@/features/auth/server/requireSession";

/** Text for the browser tab. It checks the role too, or a member would see the name of the page there. */
export async function generateMetadata(): Promise<Metadata> {
  requireAdmin(await requireSession());
  return { title: "Schema mapping | PayTrace" };
}

/** The /mapping page. Admins only: members get "Page not found". */
export default async function MappingPage() {
  requireAdmin(await requireSession());
  if (!isSampleDataAllowed()) return <NoData />;
  return (
    <>
      <PageTitle title="Tell PayTrace" accent="where your data lives.">
        <p>Match your tables to our fields. PayTrace never changes your database.</p>
      </PageTitle>
      <Card variant="compact">The schema mapping content comes in part 5.</Card>
    </>
  );
}
