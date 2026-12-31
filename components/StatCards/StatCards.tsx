import styles from "./StatCards.module.css";

type StatCardsProps = {
  /** Name of the group for screen readers. */
  label: string;
  items: {
    label: string;
    value: string;
    note: string;
    /** Orange, for the number or status that needs a person. */
    problem?: boolean;
  }[];
};

/** A row of small cards with one large number or word each. */
export function StatCards({ label, items }: StatCardsProps) {
  return (
    <section className={styles.cards} aria-label={label}>
      {items.map((item) => (
        <div key={item.label} className={item.problem ? `${styles.card} ${styles.problem}` : styles.card}>
          <p className={styles.label}>{item.label}</p>
          <p className={styles.value}>{item.value}</p>
          <p className={styles.note}>{item.note}</p>
        </div>
      ))}
    </section>
  );
}
