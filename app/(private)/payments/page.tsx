import type { Metadata } from "next";
import { HelpBox } from "@/components/HelpBox/HelpBox";
import { NoData } from "@/components/NoData/NoData";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { isSampleDataAllowed } from "@/config/env";
import { requireSession } from "@/features/auth/server/requireSession";
import { PaymentsBoard } from "@/features/payments/components/PaymentsBoard/PaymentsBoard";
import { getPayments } from "@/lib/server/sample-data";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Payments | PayTrace" };

/** The words on this page, explained in the help box. */
const HELP = [
  {
    term: "Not checked",
    text: "PayTrace asks the gateway only about suspicious payments, so normal ones are not checked.",
  },
  {
    term: "Do not match",
    text: "The shop and the gateway disagree about the payment. Start with these.",
  },
  {
    term: "Pending",
    text: "Nobody has a final answer yet. This is normal for a few minutes.",
  },
];

/** The /payments page. */
export default async function PaymentsPage() {
  const { companyName } = await requireSession();
  if (!isSampleDataAllowed()) return <NoData />;
  const payments = await getPayments();
  return (
    <>
      <PageTitle title="Every payment," accent="explained.">
        <p>Today at {companyName}. Choose a payment to see what it means.</p>
      </PageTitle>
      <PaymentsBoard payments={payments} />
      <HelpBox items={HELP} />
    </>
  );
}
