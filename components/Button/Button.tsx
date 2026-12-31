import type { ComponentProps } from "react";
import { ArrowIcon } from "../Icons/Icons";
import styles from "./Button.module.css";

type ButtonProps = Omit<ComponentProps<"button">, "className"> & {
  /** Text to show while busy, such as "Signing in". Shows a spinner and blocks clicks. */
  loadingText?: string | false;
  /** "primary" is the main action. "secondary" is a quiet, small button for anything else. */
  variant?: "primary" | "secondary";
  /** "fit" is only as wide as its text, for a button beside a heading or a field. It has no arrow. */
  size?: "fit";
};

/** The classes for one look of a button. ButtonLink uses them too, so both always look the same. */
export function buttonClass(variant: "primary" | "secondary", size?: "fit") {
  return [styles.button, variant === "secondary" && styles.secondary, size && styles.fit].filter(Boolean).join(" ");
}

/**
 * The main action button: full width, with the blue-purple gradient and an arrow
 * that moves forward on hover. Use one per form or card, so the main action is
 * clear. The secondary variant is only as wide as its text and has no arrow.
 *
 * Its size stays the same while loading. type is "button" unless set, so it
 * never submits a form by accident.
 */
export function Button({
  loadingText,
  variant = "primary",
  size,
  disabled,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonClass(variant, size)}
      type={type}
      disabled={disabled || Boolean(loadingText)}
      {...props}
    >
      {loadingText && <span className={styles.spinner} aria-hidden="true" />}
      {loadingText || children}
      {variant === "primary" && !size && !loadingText && <ArrowIcon />}
    </button>
  );
}
