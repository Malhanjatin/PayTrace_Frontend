import { Card } from "@/components/Card/Card";
import { CardHeading } from "@/components/CardHeading/CardHeading";
import type { Overview } from "@/lib/server/sample-data";
import styles from "./OrderUpdates.module.css";

const COLORS = [styles.first, styles.late, styles.retry, styles.never];

/** What happened to the orders after the gateway captured the payments. */
export function OrderUpdates({ updates, captured }: { updates: Overview["orderUpdates"]; captured: number }) {
  return (
    <Card variant="compact" stack aria-labelledby="updates-heading">
      <CardHeading id="updates-heading" title="How orders were updated">
        What happened after the gateway captured {captured} payments.
      </CardHeading>
      <ul>
        {updates.map(({ name, text, count }, index) => (
          <li key={name} className={styles.update}>
            <span className={`${styles.mark} ${COLORS[index]}`} aria-hidden="true" />
            <div className={styles.words}>
              <p className={styles.name}>{name}</p>
              <p className={styles.text}>{text}</p>
            </div>
            <span className={styles.count}>{count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
