import type { Metadata } from "next";
import { Card } from "@/components/Card/Card";
import { requireSession } from "@/features/auth/server/requireSession";
import styles from "./page.module.css";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Dashboard | PayTrace" };

/**
 * The /dashboard page, where a successful login lands.
 * Placeholder until the real dashboard is built.
 *
 * Private: without a valid session the visitor is sent to /login. It shows the
 * company name, so people who use more than one account see which one is open.
 */
export default async function DashboardPage() {
  const session = await requireSession();
  return (
    <Card aria-labelledby="dashboard-heading">
      <h1 id="dashboard-heading" className={styles.heading}>
        Dashboard
      </h1>
      <p className={styles.text}>
        Signed in to {session.companyName} as {session.email}
      </p>
      <p className={styles.text}>The dashboard has not been built yet.</p>
    </Card>
  );
}
