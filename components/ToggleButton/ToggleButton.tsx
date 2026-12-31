import type { ComponentProps } from "react";
import styles from "./ToggleButton.module.css";

type ToggleButtonProps = Omit<ComponentProps<"button">, "className" | "type" | "aria-pressed"> & {
  /** Whether this choice is on. */
  pressed: boolean;
};

/** One of a few choices beside each other, such as a filter. Put them in a role="group" with a name. */
export function ToggleButton({ pressed, ...props }: ToggleButtonProps) {
  return <button className={styles.button} type="button" aria-pressed={pressed} {...props} />;
}
