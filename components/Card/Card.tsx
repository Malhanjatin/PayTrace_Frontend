import type { ComponentProps } from "react";
import styles from "./Card.module.css";

type CardProps = Omit<ComponentProps<"section">, "className"> & {
  /** "panel" for forms and main content, "compact" for supporting content. */
  variant?: "panel" | "compact";
};

/**
 * The box that content sits in. "compact" is the same surface as "panel" with
 * less padding and no shadow.
 *
 * It renders a <section>, so give it a name with aria-labelledby. It sets no
 * outer spacing; the component using it decides that.
 */
export function Card({ variant = "panel", ...props }: CardProps) {
  return <section className={`${styles.card} ${styles[variant]}`} {...props} />;
}
