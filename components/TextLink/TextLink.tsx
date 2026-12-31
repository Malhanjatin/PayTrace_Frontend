import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./TextLink.module.css";

/**
 * A link to another page of the dashboard, inside a card or a table. Private
 * pages are loaded only when they are opened, not ahead of time.
 *
 * @param href Only fixed addresses from our own code. Never one that comes from data.
 */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className={styles.link} href={href} prefetch={false}>
      {children}
    </Link>
  );
}
