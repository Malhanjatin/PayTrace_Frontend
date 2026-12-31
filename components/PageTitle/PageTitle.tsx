import type { ReactNode } from "react";
import styles from "./PageTitle.module.css";

type PageTitleProps = {
  /** The start of the sentence, in the normal font. */
  title: string;
  /** The end of the sentence, in the brand gradient. */
  accent: string;
  /** One sentence below the heading. */
  children?: ReactNode;
  /** Optional buttons or a link on the right. */
  actions?: ReactNode;
};

/**
 * The top of a dashboard page: the h1, one sentence and the main buttons. The
 * accent appears from left to right while a line with an open ring draws itself
 * under it, as in the logo.
 */
export function PageTitle({ title, accent, children, actions }: PageTitleProps) {
  return (
    <div className={styles.top}>
      <div>
        <h1 className={styles.title}>
          {title} <span className={styles.accent}>
            <span className={styles.words}>{accent}</span>
          </span>
        </h1>
        {children && <div className={styles.intro}>{children}</div>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
