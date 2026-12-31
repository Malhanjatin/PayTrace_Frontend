import type { ReactNode } from "react";
import type { SectionId } from "../../content";
import { ScrollLine } from "../ScrollLine/ScrollLine";
import styles from "./Section.module.css";

type SectionProps = {
  /** Where the header links lead. The heading gets the same id with "-heading". */
  id: SectionId;
  heading: string;
  /** The sentences under the heading. */
  intro?: ReactNode;
  /** "stacked" puts the content below the heading, "split" beside it on wide screens. */
  layout?: "stacked" | "split";
  children?: ReactNode;
};

/** One section of the public page: its heading, a short text, its content, and its part of the scroll line. */
export function Section({ id, heading, intro, layout = "stacked", children }: SectionProps) {
  return (
    // tabIndex lets a link move the focus here, without adding a stop for the Tab key.
    <section id={id} className={styles[layout]} aria-labelledby={`${id}-heading`} tabIndex={-1}>
      <ScrollLine />
      <div>
        <h2 id={`${id}-heading`} className={styles.heading}>
          {heading}
        </h2>
        {intro && <p className={styles.intro}>{intro}</p>}
      </div>
      {children && <div>{children}</div>}
    </section>
  );
}
