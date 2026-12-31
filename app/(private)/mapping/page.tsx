import type { Metadata } from "next";
import { HelpBox } from "@/components/HelpBox/HelpBox";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireAdmin, requireSession } from "@/features/auth/server/requireSession";
import { MappingForm } from "@/features/mapping/components/MappingForm/MappingForm";
import { TableLinks } from "@/features/mapping/components/TableLinks/TableLinks";
import { getMapping } from "@/lib/server/sample-data";

/** Text for the browser tab. It checks the role too, or a member would see the name of the page there. */
export async function generateMetadata(): Promise<Metadata> {
  requireAdmin(await requireSession());
  return { title: "Schema mapping | PayTrace" };
}

/** The words on this page, explained in the help box. */
const HELP = [
  {
    term: "Mapping",
    text: "It tells PayTrace which of your columns holds the order number, amount and status.",
  },
  {
    term: "Why statuses matter",
    text: 'If "confirmed" were matched to Pending, every paid order would look like a problem.',
  },
  {
    term: "Is it safe to try?",
    text: "Yes. Saving creates a new version, and nothing in your database changes.",
  },
];

/** The /mapping page. Admins only: members get "Page not found". */
export default async function MappingPage() {
  requireAdmin(await requireSession());
  if (!isSampleDataAllowed()) return <NoData />;
  const { version, fields, statuses, preview, links } = await getMapping();
  return (
    <>
      <PageTitle
        title="Tell PayTrace"
        accent="where your data lives."
        actions={<p>Version {version} is active</p>}
      >
        <p>Match your tables to our fields. PayTrace never changes your database.</p>
      </PageTitle>
      <MappingForm version={version} fields={fields} statuses={statuses} preview={preview}>
        <TableLinks links={links} />
      </MappingForm>
      <HelpBox items={HELP} />
    </>
  );
}
