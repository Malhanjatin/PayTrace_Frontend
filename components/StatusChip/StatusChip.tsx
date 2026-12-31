import type { ReactNode } from "react";
import styles from "./StatusChip.module.css";

/** What the coloured dot means. */
export type StatusTone = "ok" | "failed" | "waiting";

const TONES = new Map<string, StatusTone>([
  ["Successful", "ok"],
  ["Paid", "ok"],
  ["Report ready", "ok"],
  ["Failed", "failed"],
]);

/** Returns the colour that belongs to a status word. Anything unknown is grey, so it never looks like good news. */
export function toneOf(status: string): StatusTone {
  return TONES.get(status) ?? "waiting";
}

/** A status with a coloured dot. The word always says the status too, so colour is never the only sign. */
export function StatusChip({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span className={styles.chip}>
      <span className={`${styles.dot} ${styles[tone]}`} aria-hidden="true" />
      {children}
    </span>
  );
}
