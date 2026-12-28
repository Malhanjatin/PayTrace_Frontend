import type { ReactNode } from "react";
import { ErrorIcon } from "../Icons/Icons";
import styles from "./Alert.module.css";

/**
 * A red box for a problem with the whole form or page. For a problem with one
 * field, use the error prop of TextField instead.
 *
 * Put it inside an element with role="alert" that is always on the page, or
 * screen readers may not announce it.
 *
 * @param children The message.
 */
export function Alert({ children }: { children: ReactNode }) {
  return (
    <p className={styles.alert}>
      <ErrorIcon />
      {children}
    </p>
  );
}
