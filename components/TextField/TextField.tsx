import type { ComponentProps, ReactNode } from "react";
import { ErrorIcon } from "../Icons/Icons";
import styles from "./TextField.module.css";

type TextFieldProps = Omit<ComponentProps<"input">, "className" | "id"> & {
  /** Links the label and the error message to the input. Must be unique on the page. */
  id: string;
  label: string;
  /** Icon at the left end of the input. */
  icon: ReactNode;
  /** Message under the input. Leave empty when the value is fine. */
  error?: string;
  /** An IconButton at the right end of the input. */
  action?: ReactNode;
};

/**
 * A text input with its label, icon and error message.
 *
 * When there is an error the border turns red, and screen readers read the
 * message together with the field. Any other prop, such as type, autoComplete
 * or ref, goes straight to the <input>.
 */
export function TextField({ id, label, icon, error, action, ...props }: TextFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.control}>
        <span className={styles.icon}>{icon}</span>
        <input
          id={id}
          className={action ? `${styles.input} ${styles.withAction}` : styles.input}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {action && <span className={styles.action}>{action}</span>}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          <ErrorIcon />
          {error}
        </p>
      )}
    </div>
  );
}
