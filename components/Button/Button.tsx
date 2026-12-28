import type { ComponentProps } from "react";
import { ArrowIcon } from "../Icons/Icons";
import styles from "./Button.module.css";

type ButtonProps = Omit<ComponentProps<"button">, "className"> & {
  /** Text to show while busy, such as "Signing in". Shows a spinner and blocks clicks. */
  loadingText?: string | false;
};

/**
 * The main action button: full width, with the blue-purple gradient and an arrow
 * that moves forward on hover. Use one per
 * form or card, so the main action is clear.
 *
 * Its size stays the same while loading. type is "button" unless set, so it
 * never submits a form by accident.
 */
export function Button({ loadingText, disabled, type = "button", children, ...props }: ButtonProps) {
  return (
    <button className={styles.button} type={type} disabled={disabled || Boolean(loadingText)} {...props}>
      {loadingText && <span className={styles.spinner} aria-hidden="true" />}
      {loadingText || children}
      {!loadingText && <ArrowIcon />}
    </button>
  );
}
