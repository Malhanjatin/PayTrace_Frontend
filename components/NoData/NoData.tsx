import { Card } from "../Card/Card";
import styles from "./NoData.module.css";

/** Shown instead of a dashboard page when no real data is connected and sample data is off. */
export function NoData() {
  return (
    <Card aria-labelledby="no-data-heading">
      <h1 id="no-data-heading" className={styles.heading}>
        No data connected yet
      </h1>
      <p className={styles.text}>This page will show your orders and payments once they are connected.</p>
    </Card>
  );
}
