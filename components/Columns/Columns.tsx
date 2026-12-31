import type { ReactNode } from "react";
import styles from "./Columns.module.css";

type ColumnsProps = {
  /** "equal", "wide-first" for 3 to 2, or "main-details" for a list with details beside it. */
  split: "equal" | "wide-first" | "main-details";
  /** Two cards. */
  children: ReactNode;
};

/** Two cards beside each other. They go below each other when there is too little room. */
export function Columns({ split, children }: ColumnsProps) {
  return <div className={`${styles.columns} ${styles[split]}`}>{children}</div>;
}
