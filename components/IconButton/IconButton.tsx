import type { ComponentProps } from "react";
import styles from "./IconButton.module.css";

type IconButtonProps = Omit<ComponentProps<"button">, "className" | "aria-label"> & {
  /** What the button does, such as "Show password". Read by screen readers. */
  label: string;
};

/** A 44px square button that shows only an icon. Pass the icon as its child. */
export function IconButton({ label, type = "button", ...props }: IconButtonProps) {
  return <button className={styles.button} type={type} aria-label={label} {...props} />;
}
