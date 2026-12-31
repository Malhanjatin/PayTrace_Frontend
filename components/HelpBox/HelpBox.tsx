import styles from "./HelpBox.module.css";

/**
 * Explains the words on a page. Closed until someone opens it.
 *
 * @param items A term and what it means, in plain words.
 */
export function HelpBox({ items }: { items: { term: string; text: string }[] }) {
  return (
    <details className={styles.box}>
      <summary className={styles.summary}>What does this page tell me?</summary>
      <dl className={styles.items}>
        {items.map(({ term, text }) => (
          <div key={term}>
            <dt className={styles.term}>{term}</dt>
            <dd className={styles.text}>{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
