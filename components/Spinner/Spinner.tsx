import styles from "./Spinner.module.css";

/** A small turning ring beside text such as "Checking". The text says the same, so screen readers skip it. */
export function Spinner({ tone = "accent" }: { tone?: "accent" | "failed" }) {
  return <span className={`${styles.spinner} ${styles[tone]}`} aria-hidden="true" />;
}
