import styles from "./ScrollLine.module.css";

/**
 * The part of the scroll line that belongs to one section. The parts join into
 * one line that winds down the page, and it draws itself while the visitor
 * scrolls. It is CSS only, and hidden from screen readers because it is decoration.
 *
 * The parent must be a section with "position: relative" in a list of sections.
 */
export function ScrollLine() {
  return (
    <div className={styles.line} aria-hidden="true">
      <span className={styles.head} />
    </div>
  );
}
