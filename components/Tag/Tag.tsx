import type { ReactNode } from "react";
import styles from "./Tag.module.css";

/**
 * A small label that says where something comes from.
 *
 * @param tone "ai" for AI, "code" for fixed rules, "sample" for made-up data.
 */
export function Tag({ tone, children }: { tone: "ai" | "code" | "sample"; children: ReactNode }) {
  return <span className={`${styles.tag} ${styles[tone]}`}>{children}</span>;
}
