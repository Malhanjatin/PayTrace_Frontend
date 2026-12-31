import type { ComponentProps } from "react";
import styles from "./SelectField.module.css";

type SelectFieldProps = Omit<ComponentProps<"select">, "className" | "children"> & {
  /** Read by screen readers. The row of the table shows the same to everyone else. */
  label: string;
  /** The first one is chosen at the start. */
  options: (string | { value: string; label: string })[];
  /** Orange border: this one still needs a choice. */
  attention?: boolean;
};

/** A list to choose from, inside a table. */
export function SelectField({ label, options, attention, ...props }: SelectFieldProps) {
  return (
    <select className={attention ? `${styles.select} ${styles.attention}` : styles.select} aria-label={label} {...props}>
      {options.map((option) => {
        const { value, label: text } = typeof option === "string" ? { value: option, label: option } : option;
        return (
          <option key={value} value={value}>
            {text}
          </option>
        );
      })}
    </select>
  );
}
