import type { Metadata } from "next";
import { Card } from "@/components/Card/Card";
import styles from "./page.module.css";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Dashboard | PayTrace" };

/**
 * The /dashboard page, where a successful login lands.
 * Placeholder until the real dashboard is built.
 *
 * It does not check the session cookie yet, so anyone can open it.
 * Add that check before showing real data here.
 */
export default function DashboardPage() {
  return (
    <Card aria-labelledby="dashboard-heading">
      <h1 id="dashboard-heading" className={styles.heading}>
        Dashboard
      </h1>
      <p className={styles.text}>The dashboard has not been built yet.</p>
    </Card>
  );
}
