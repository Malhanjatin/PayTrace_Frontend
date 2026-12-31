import type { ComponentProps } from "react";
import styles from "./Card.module.css";

type CardProps = Omit<ComponentProps<"section">, "className"> & {
  /** "panel" for forms and main content, "compact" for supporting content. */
  variant?: "panel" | "compact";
  /** "ai" for text written by AI, "tinted" for a supporting purple card. */
  tone?: "plain" | "ai" | "tinted";
  /** Puts the content in one column with even space between the parts. */
  stack?: boolean;
};

/**
 * The box that content sits in. "compact" is the same surface as "panel" with
 * less padding and no shadow.
 *
 * It renders a <section>, so give it a name with aria-labelledby. It sets no
 * outer spacing; the component using it decides that.
 */
export function Card({ variant = "panel", tone = "plain", stack = false, ...props }: CardProps) {
  const classes = [styles.card, styles[variant], styles[tone], stack && styles.stack].filter(Boolean).join(" ");
  return <section className={classes} {...props} />;
}
