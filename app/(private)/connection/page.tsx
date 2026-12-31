import type { Metadata } from "next";
import { NoData } from "@/components/NoData/NoData";
import { TraceCard } from "@/components/TraceCard/TraceCard";
import { isSampleDataAllowed } from "@/config/env";
import { requireAdmin, requireSession } from "@/features/auth/server/requireSession";
import { ConnectionBoard } from "@/features/connections/components/ConnectionBoard/ConnectionBoard";
import { ConnectionDiagram } from "@/features/connections/components/ConnectionDiagram/ConnectionDiagram";
import { People } from "@/features/connections/components/People/People";
import { getConnection } from "@/lib/server/sample-data";

/** Text for the browser tab. It checks the role too, or a member would see the name of the page there. */
export async function generateMetadata(): Promise<Metadata> {
  requireAdmin(await requireSession());
  return { title: "Connection | PayTrace" };
}

/** The /connection page. Admins only: members get "Page not found". */
export default async function ConnectionPage() {
  const { companyName } = requireAdmin(await requireSession());
  if (!isSampleDataAllowed()) return <NoData />;
  const { sources, tests, people } = await getConnection();
  return (
    <>
      <ConnectionBoard companyName={companyName} tests={tests} sources={sources}>
        <TraceCard id="sharing-heading" title="What goes where" note="Nothing is ever sent back to your database.">
          <ConnectionDiagram companyName={companyName} />
        </TraceCard>
      </ConnectionBoard>
      <People people={people} companyName={companyName} />
    </>
  );
}
