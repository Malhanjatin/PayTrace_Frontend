import type { Metadata } from "next";
import { Card } from "@/components/Card/Card";
import { Header } from "@/components/Header/Header";
import styles from "./not-found.module.css";

/** Text for the browser tab. */
export const metadata: Metadata = { title: "Page not found | PayTrace" };

/**
 * Shown for any address that does not exist. Next.js has its own version, but it
 * uses inline styles, which our Content-Security-Policy blocks.
 *
 * It must look the same for a missing order and another company's order.
 */
export default function NotFound() {
  return (
    <div className={styles.page}>
      <Header />
      <main>
        <Card aria-labelledby="not-found-heading">
          <h1 id="not-found-heading" className={styles.heading}>
            Page not found
          </h1>
          <p className={styles.text}>Check the address and try again.</p>
        </Card>
      </main>
    </div>
  );
}
