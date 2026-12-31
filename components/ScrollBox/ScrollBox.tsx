import type { ReactNode } from "react";
import styles from "./ScrollBox.module.css";

/**
 * Lets a wide table or diagram scroll inside its own box, so the page never
 * scrolls sideways. It can have the keyboard focus, so arrow keys scroll it too.
 *
 * @param label What is inside, for screen readers.
 */
export function ScrollBox({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.box} role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}
