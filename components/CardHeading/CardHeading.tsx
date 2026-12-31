import type { ReactNode } from "react";
import styles from "./CardHeading.module.css";

type CardHeadingProps = {
  /** Names the card: pass the same text to aria-labelledby of the Card. */
  id: string;
  title: string;
  /** One sentence below the heading. */
  children?: ReactNode;
  /** A button on the right. */
  action?: ReactNode;
};

/** The h2 of a dashboard card, with a sentence and an optional button. */
export function CardHeading({ id, title, children, action }: CardHeadingProps) {
  return (
    <div className={styles.top}>
      <div className={styles.words}>
        <h2 id={id} className={styles.heading}>
          {title}
        </h2>
        {children && <p className={styles.note}>{children}</p>}
      </div>
      {action}
    </div>
  );
}
